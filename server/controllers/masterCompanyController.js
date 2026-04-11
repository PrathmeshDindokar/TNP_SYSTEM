const pool = require('../config/database');
const { logAudit, logMultipleFieldUpdates } = require('../utils/auditLogger');

/**
 * Get all companies from master table with optional filters
 */
const getAllCompanies = async (req, res) => {
    try {
        const {
            visit_year,
            area,
            city,
            branch,
            company_name,
            company_type,
            industrial_visit,
            scope,
            company_status
        } = req.query;

        let query = 'SELECT company_id, company_name, company_type, city, area, branch, package, bond, hr_name, hr_contact, hr_email, skills, remarks, visit_year, DATE(visit_date) as visit_date, industrial_visit, scope, company_website, company_status, status_color, created_at, updated_at FROM master_companies WHERE 1=1';
        const params = [];

        // Apply filters
        if (visit_year) {
            query += ' AND visit_year = ?';
            params.push(visit_year);
        }
        if (area) {
            query += ' AND area = ?';
            params.push(area);
        }
        if (city) {
            query += ' AND city = ?';
            params.push(city);
        }
        if (branch) {
            query += ' AND branch LIKE ?';
            params.push(`%${branch}%`);
        }
        if (company_name) {
            query += ' AND company_name LIKE ?';
            params.push(`%${company_name}%`);
        }
        if (company_type) {
            query += ' AND company_type = ?';
            params.push(company_type);
        }
        if (industrial_visit) {
            query += ' AND industrial_visit = ?';
            params.push(industrial_visit);
        }
        if (scope) {
            query += ' AND scope = ?';
            params.push(scope);
        }
        if (company_status) {
            query += ' AND company_status = ?';
            params.push(company_status);
        }

        query += ' ORDER BY company_name ASC';

        // Add visit_note for upcoming companies
        const companiesQuery = `
            SELECT mc.*, vs.visit_note as visit_note
            FROM (${query}) mc
            LEFT JOIN visit_schedules vs ON mc.company_id = vs.company_id AND vs.status_label = 'Upcoming'
        `;

        const [companies] = await pool.query(companiesQuery, params);
        
        res.json({
            success: true,
            data: companies,
            count: companies.length
        });
    } catch (error) {
        console.error('Error fetching companies:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Get a single company by ID
 */
const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [companies] = await pool.query(
            'SELECT * FROM master_companies WHERE company_id = ?',
            [id]
        );

        if (companies.length === 0) {
            return res.status(404).json({ success: false, message: 'Company not found' });
        }

        res.json({ success: true, data: companies[0] });
    } catch (error) {
        console.error('Error fetching company:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Add a new company (TPO only)
 */
const addCompany = async (req, res) => {
    try {
        let {
            company_name,
            company_type,
            city,
            area,
            branch,
            package: packageValue,
            bond,
            hr_name,
            hr_contact,
            hr_email,
            skills,
            remarks,
            visit_year,
            visit_date,
            industrial_visit,
            scope,
            company_website,
            company_status,
            status_color
        } = req.body;

        // Sanitize ENUMs and empty strings
        company_type = company_type || null;
        bond = bond || 'No';
        industrial_visit = industrial_visit || 'No';
        scope = scope || null;
        company_status = company_status || 'Pending';
        status_color = status_color || 'None';
        visit_year = visit_year || null;
        packageValue = packageValue || null;

        // Normalize visit_date to YYYY-MM-DD format
        const normalizedVisitDate = visit_date ? new Date(visit_date).toISOString().split('T')[0] : null;

        const [result] = await pool.query(
            `INSERT INTO master_companies (
                company_name, company_type, city, area, branch, package, bond,
                hr_name, hr_contact, hr_email, skills, remarks, visit_year,
                visit_date, industrial_visit, scope, company_website,
                company_status, status_color, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                company_name, company_type, city, area, branch, packageValue, bond,
                hr_name, hr_contact, hr_email, skills, remarks, visit_year,
                normalizedVisitDate, industrial_visit, scope, company_website,
                company_status, status_color || 'None', req.user.user_id
            ]
        );

        const companyId = result.insertId;

        // Automatically create a visit schedule if status is Upcoming and visit_date is provided
        if (company_status === 'Upcoming' && normalizedVisitDate) {
            await pool.query(
                `INSERT INTO visit_schedules (company_id, visit_date, status_label, visit_note, created_by) 
                 VALUES (?, ?, 'Upcoming', 'Auto-created from Master Company Addition', ?)`,
                [companyId, normalizedVisitDate, req.user.user_id]
            );
        }

        // Log the creation
        await logAudit(
            'master_companies',
            companyId,
            'INSERT',
            null,
            null,
            company_name,
            req.user.user_id,
            req.user.username
        );

        res.status(201).json({
            success: true,
            message: 'Company added successfully',
            data: { company_id: companyId }
        });
    } catch (error) {
        console.error('Error adding company:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Update a company field (inline edit - TPO only)
 */
const updateCompanyField = async (req, res) => {
    try {
        const { id } = req.params;
        let { field, value } = req.body;

        // Validate field name to prevent SQL injection
        const allowedFields = [
            'company_name', 'company_type', 'city', 'area', 'branch', 'package',
            'bond', 'hr_name', 'hr_contact', 'hr_email', 'skills', 'remarks',
            'visit_year', 'visit_date', 'industrial_visit', 'scope',
            'company_website', 'company_status', 'status_color'
        ];

        if (!allowedFields.includes(field)) {
            return res.status(400).json({ success: false, message: 'Invalid field name' });
        }

        // Get old value for audit log
        const [oldData] = await pool.query(
            `SELECT ${field} FROM master_companies WHERE company_id = ?`,
            [id]
        );

        if (oldData.length === 0) {
            return res.status(404).json({ success: false, message: 'Company not found' });
        }

        const oldValue = oldData[0][field];

        // Pre-format visit_date to YYYY-MM-DD if applicable to stop MySQL strictly rejecting ISO strings
        if (field === 'visit_date' && value) {
            value = new Date(value).toISOString().split('T')[0];
        }

        // Update the field
        const query = `UPDATE master_companies SET ${field} = ?, updated_at = NOW() WHERE company_id = ?`;
        await pool.query(query, [value, id]);

        // If updating visit_date, sync to visit_schedules
        if (field === 'visit_date') {
            await pool.query(
                `UPDATE visit_schedules SET visit_date = ?, updated_at = NOW() WHERE company_id = ? AND status_label = 'Upcoming'`,
                [value, id]
            );
        } else if (field === 'company_status' && value === 'Upcoming') {
            // If changing status to Upcoming, insert a schedule if none exists and a date is available
            const [companyData] = await pool.query(`SELECT visit_date FROM master_companies WHERE company_id = ?`, [id]);
            if (companyData.length > 0 && companyData[0].visit_date) {
                const visitDateStr = new Date(companyData[0].visit_date).toISOString().split('T')[0];
                const [existingSchedule] = await pool.query(
                    `SELECT schedule_id FROM visit_schedules WHERE company_id = ? AND status_label = 'Upcoming'`,
                    [id]
                );
                if (existingSchedule.length === 0) {
                    await pool.query(
                        `INSERT INTO visit_schedules (company_id, visit_date, status_label, visit_note, created_by) 
                         VALUES (?, ?, 'Upcoming', 'Auto-created from status update', ?)`,
                        [id, visitDateStr, req.user.user_id]
                    );
                }
            }
        }

        // Log the update
        await logAudit(
            'master_companies',
            id,
            'UPDATE',
            field,
            String(oldValue),
            String(value),
            req.user.user_id,
            req.user.username
        );

        res.json({
            success: true,
            message: 'Field updated successfully',
            data: { field, value }
        });
    } catch (error) {
        console.error('Error updating company field:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Update entire company (TPO only)
 */
const updateCompany = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Get old values for audit log
        const [oldData] = await pool.query(
            'SELECT * FROM master_companies WHERE company_id = ?',
            [id]
        );

        if (oldData.length === 0) {
            return res.status(404).json({ success: false, message: 'Company not found' });
        }

        const oldCompany = oldData[0];

        // Build update query dynamically
        const allowedFields = [
            'company_name', 'company_type', 'city', 'area', 'branch', 'package',
            'bond', 'hr_name', 'hr_contact', 'hr_email', 'skills', 'remarks',
            'visit_year', 'visit_date', 'industrial_visit', 'scope',
            'company_website', 'company_status', 'status_color'
        ];

        const updateFields = [];
        const params = [];
        const changes = {};

        for (const field of allowedFields) {
            if (updates[field] !== undefined && updates[field] !== oldCompany[field]) {
                updateFields.push(`${field} = ?`);
                params.push(updates[field]);
                changes[field] = {
                    oldValue: String(oldCompany[field] || ''),
                    newValue: String(updates[field] || '')
                };
            }
        }

        if (updateFields.length === 0) {
            return res.json({ success: true, message: 'No changes detected' });
        }

        params.push(id);
        const query = `UPDATE master_companies SET ${updateFields.join(', ')}, updated_at = NOW() WHERE company_id = ?`;
        
        await pool.query(query, params);

        // Sync with visit_schedules if changed to Upcoming with a date
        if (updates.company_status === 'Upcoming' && updates.visit_date) {
            const visitDateStr = new Date(updates.visit_date).toISOString().split('T')[0];
            const [existingSchedule] = await pool.query(
                `SELECT schedule_id FROM visit_schedules WHERE company_id = ? AND status_label = 'Upcoming'`,
                [id]
            );
            if (existingSchedule.length === 0) {
                await pool.query(
                    `INSERT INTO visit_schedules (company_id, visit_date, status_label, visit_note, created_by) 
                     VALUES (?, ?, 'Upcoming', 'Auto-created from Master Company Update', ?)`,
                    [id, visitDateStr, req.user.user_id]
                );
            } else {
                await pool.query(
                    `UPDATE visit_schedules SET visit_date = ? WHERE company_id = ? AND status_label = 'Upcoming'`,
                    [visitDateStr, id]
                );
            }
        }

        // Log multiple field updates
        await logMultipleFieldUpdates(
            'master_companies',
            id,
            changes,
            req.user.user_id,
            req.user.username
        );

        res.json({
            success: true,
            message: 'Company updated successfully'
        });
    } catch (error) {
        console.error('Error updating company:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Delete a company (TPO only)
 */
const deleteCompany = async (req, res) => {
    try {
        const { id } = req.params;

        // Get company name for audit log
        const [company] = await pool.query(
            'SELECT company_name FROM master_companies WHERE company_id = ?',
            [id]
        );

        if (company.length === 0) {
            return res.status(404).json({ success: false, message: 'Company not found' });
        }

        await pool.query('DELETE FROM master_companies WHERE company_id = ?', [id]);

        // Log the deletion
        await logAudit(
            'master_companies',
            id,
            'DELETE',
            null,
            company[0].company_name,
            null,
            req.user.user_id,
            req.user.username
        );

        res.json({ success: true, message: 'Company deleted successfully' });
    } catch (error) {
        console.error('Error deleting company:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Get unique filter values for dropdowns
 */
const getFilterOptions = async (req, res) => {
    try {
        const [years] = await pool.query(
            'SELECT DISTINCT visit_year FROM master_companies WHERE visit_year IS NOT NULL ORDER BY visit_year DESC'
        );
        
        const [areas] = await pool.query(
            'SELECT DISTINCT area FROM master_companies WHERE area IS NOT NULL AND area != "" ORDER BY area'
        );
        
        const [cities] = await pool.query(
            'SELECT DISTINCT city FROM master_companies WHERE city IS NOT NULL AND city != "" ORDER BY city'
        );
        
        const [companyTypes] = await pool.query(
            'SELECT DISTINCT company_type FROM master_companies WHERE company_type IS NOT NULL ORDER BY company_type'
        );

        res.json({
            success: true,
            data: {
                years: years.map(y => y.visit_year),
                areas: areas.map(a => a.area),
                cities: cities.map(c => c.city),
                companyTypes: companyTypes.map(ct => ct.company_type),
                branches: ['CSE', 'IT', 'ECE', 'MECH', 'CIVIL'],
                industrialVisit: ['Yes', 'No'],
                scopes: ['Placement', 'Internship', 'Both'],
                statuses: ['Already Visited', 'Upcoming', 'Pending']
            }
        });
    } catch (error) {
        console.error('Error fetching filter options:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * Get dashboard statistics - efficient COUNT queries
 */
const getDashboardStats = async (req, res) => {
    try {
        // Get total companies count
        const [companyCount] = await pool.query(
            'SELECT COUNT(*) as count FROM master_companies'
        );

        // Get active companies count (from regular companies table with status 'Active')
        const [activeCompanyCount] = await pool.query(
            "SELECT COUNT(*) as count FROM companies WHERE status = 'Active'"
        );

        // Get total students count
        const [studentCount] = await pool.query(
            'SELECT COUNT(*) as count FROM students'
        );

        // Get students placed count
        const [placedCount] = await pool.query(
            "SELECT COUNT(*) as count FROM students WHERE placement_status = 'Placed'"
        );

        // Get active drives (schedules with status 'Upcoming' or 'Active')
        const [activeDrivesCount] = await pool.query(
            "SELECT COUNT(*) as count FROM visit_schedules WHERE status_label IN ('Upcoming', 'Active')"
        );

        // Get upcoming visits
        const [upcomingVisitsCount] = await pool.query(
            "SELECT COUNT(*) as count FROM visit_schedules WHERE status_label = 'Upcoming'"
        );

        // Get total applications count
        const [applicationCount] = await pool.query(
            'SELECT COUNT(*) as count FROM applications'
        );

        res.json({
            success: true,
            data: {
                totalCompanies: companyCount[0].count,
                activeCompanies: activeCompanyCount[0].count,
                totalStudents: studentCount[0].count,
                studentsPlaced: placedCount[0].count,
                activeDrives: activeDrivesCount[0].count,
                upcomingVisits: upcomingVisitsCount[0].count,
                totalApplications: applicationCount[0].count
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    getAllCompanies,
    getCompanyById,
    addCompany,
    updateCompanyField,
    updateCompany,
    deleteCompany,
    getFilterOptions,
    getDashboardStats
};
