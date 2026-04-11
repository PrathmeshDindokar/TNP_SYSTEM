const pool = require('../config/database');
const { logAudit } = require('../utils/auditLogger');

/**
 * Get all upcoming visit schedules
 */
const getAllVisitSchedules = async (req, res) => {
    try {
        const query = `
            SELECT 
                vs.*,
                mc.company_name,
                mc.status_color,
                mc.company_type,
                mc.package,
                mc.scope
            FROM visit_schedules vs
            JOIN master_companies mc ON vs.company_id = mc.company_id
            WHERE vs.status_label = 'Upcoming'
            ORDER BY vs.visit_date ASC
        `;

        const [schedules] = await pool.query(query);

        const schedulesWithCountdown = schedules.map(schedule => {
            const today = new Date();
            const visitDate = new Date(schedule.visit_date);

            today.setHours(0, 0, 0, 0);
            visitDate.setHours(0, 0, 0, 0);

            const diffTime = visitDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let countdownText;
            if (diffDays === 0) countdownText = 'Coming Today';
            else if (diffDays === 1) countdownText = 'Coming Tomorrow';
            else if (diffDays > 1) countdownText = `Coming in ${diffDays} days`;
            else countdownText = `Passed ${Math.abs(diffDays)} days ago`;

            return {
                ...schedule,
                countdown: diffDays,
                countdown_text: countdownText
            };
        });

        res.json({
            success: true,
            count: schedulesWithCountdown.length,
            data: schedulesWithCountdown
        });
    } catch (error) {
        console.error('Error fetching visit schedules:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Get visit schedule by ID
 */
const getVisitScheduleById = async (req, res) => {
    try {
        const { id } = req.params;

        const query = `
            SELECT 
                vs.*,
                mc.company_name,
                mc.status_color
            FROM visit_schedules vs
            JOIN master_companies mc ON vs.company_id = mc.company_id
            WHERE vs.schedule_id = ?
        `;

        const [result] = await pool.query(query, [id]);

        if (result.length === 0) {
            return res.status(404).json({ success: false, message: 'Visit schedule not found' });
        }

        res.json({ success: true, data: result[0] });
    } catch (error) {
        console.error('Error fetching visit schedule:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Add new visit schedule (TPO only)
 */
const addVisitSchedule = async (req, res) => {
    try {
        const { company_id, visit_date } = req.body;

        if (!company_id || !visit_date) {
            return res.status(400).json({
                success: false,
                message: 'Company and visit date are required'
            });
        }

        // Check company and validate visit date
        const [company] = await pool.query(
            `SELECT company_id, company_name, visit_date
             FROM master_companies
             WHERE company_id = ?`,
            [company_id]
        );

        if (company.length === 0) {
            return res.status(404).json({ success: false, message: 'Company not found' });
        }

        const masterVisitDate = company[0].visit_date;
        if (!masterVisitDate) {
            return res.status(400).json({
                success: false,
                message: 'Company does not have a visit date set in master table'
            });
        }

        // Validate that the provided visit_date matches the master visit date
        // Normalize both dates to YYYY-MM-DD format for comparison
        const normalizedVisitDate = new Date(visit_date).toISOString().split('T')[0];
        const normalizedMasterDate = new Date(masterVisitDate).toISOString().split('T')[0];

        if (normalizedVisitDate !== normalizedMasterDate) {
            return res.status(400).json({
                success: false,
                message: `Visit date must match the master table date for this company. Expected: ${normalizedMasterDate}, Received: ${normalizedVisitDate}`
            });
        }

        // Prevent duplicate schedule
        const [existing] = await pool.query(
            `SELECT schedule_id 
             FROM visit_schedules 
             WHERE company_id = ? AND status_label = 'Upcoming'`,
            [company_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Visit schedule already exists for this company'
            });
        }

        // Insert schedule
        const [result] = await pool.query(
            `INSERT INTO visit_schedules
             (company_id, visit_date, status_label)
             VALUES (?, ?, ?)`,
            [company_id, masterVisitDate, 'Upcoming']
        );

        const scheduleId = result.insertId;

        // Update master table visit date (though it should already be set)
        await pool.query(
            `UPDATE master_companies
             SET visit_date = ?
             WHERE company_id = ?`,
            [masterVisitDate, company_id]
        );

        // Audit log
        await logAudit(
            'visit_schedules',
            scheduleId,
            'INSERT',
            null,
            null,
            company[0].company_name,
            req.user.user_id,
            req.user.username
        );

        res.status(201).json({
            success: true,
            message: 'Visit schedule added successfully',
            data: { schedule_id: scheduleId }
        });
    } catch (error) {
        console.error('Error adding visit schedule:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Update visit remarks
 */
const updateVisitNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { remarks } = req.body;

        const [oldData] = await pool.query(
            'SELECT remarks FROM visit_schedules WHERE schedule_id = ?',
            [id]
        );

        if (oldData.length === 0) {
            return res.status(404).json({ success: false, message: 'Visit schedule not found' });
        }

        await pool.query(
            `UPDATE visit_schedules 
             SET remarks = ?, updated_at = NOW() 
             WHERE schedule_id = ?`,
            [remarks || '', id]
        );

        await logAudit(
            'visit_schedules',
            id,
            'UPDATE',
            'remarks',
            oldData[0].remarks,
            remarks,
            req.user.user_id,
            req.user.username
        );

        res.json({ success: true, message: 'Remarks updated successfully' });
    } catch (error) {
        console.error('Error updating remarks:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Update visit schedule status
 */
const updateScheduleStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status_label } = req.body;

        const allowedStatuses = ['Upcoming', 'Completed', 'Cancelled'];
        if (!allowedStatuses.includes(status_label)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        await pool.query(
            `UPDATE visit_schedules 
             SET status_label = ?, updated_at = NOW() 
             WHERE schedule_id = ?`,
            [status_label, id]
        );

        await logAudit(
            'visit_schedules',
            id,
            'UPDATE',
            'status_label',
            null,
            status_label,
            req.user.user_id,
            req.user.username
        );

        res.json({ success: true, message: 'Schedule status updated successfully' });
    } catch (error) {
        console.error('Error updating status:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Delete visit schedule
 */
const deleteVisitSchedule = async (req, res) => {
    try {
        const { id } = req.params;

        const [schedule] = await pool.query(
            'SELECT company_id FROM visit_schedules WHERE schedule_id = ?',
            [id]
        );

        if (schedule.length === 0) {
            return res.status(404).json({ success: false, message: 'Visit schedule not found' });
        }

        await pool.query(
            'DELETE FROM visit_schedules WHERE schedule_id = ?',
            [id]
        );

        await logAudit(
            'visit_schedules',
            id,
            'DELETE',
            null,
            String(schedule[0].company_id),
            null,
            req.user.user_id,
            req.user.username
        );

        res.json({ success: true, message: 'Visit schedule deleted successfully' });
    } catch (error) {
        console.error('Error deleting visit schedule:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Get companies with visit dates for dropdown
 */
const getUpcomingCompanies = async (req, res) => {
    try {
        const [companies] = await pool.query(
            `SELECT company_id, company_name, company_type, status_color, visit_date, company_status
             FROM master_companies
             WHERE visit_date IS NOT NULL
             ORDER BY company_name`
        );

        res.json({ success: true, data: companies });
    } catch (error) {
        console.error('Error fetching companies:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    getAllVisitSchedules,
    getVisitScheduleById,
    addVisitSchedule,
    updateVisitNote,
    updateScheduleStatus,
    deleteVisitSchedule,
    getUpcomingCompanies
};

