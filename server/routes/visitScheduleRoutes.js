const express = require('express');
const router = express.Router();
const {
    getAllVisitSchedules,
    getVisitScheduleById,
    addVisitSchedule,
    updateVisitNote,
    updateScheduleStatus,
    deleteVisitSchedule,
    getUpcomingCompanies
} = require('../controllers/visitScheduleController');
const { authMiddleware } = require('../middleware/auth');

// All routes accessible to authenticated users (TPO and User both have full access)
router.get('/', authMiddleware, getAllVisitSchedules);
router.get('/:id', authMiddleware, getVisitScheduleById);
router.get('/companies/upcoming', authMiddleware, getUpcomingCompanies);
router.post('/', authMiddleware, addVisitSchedule);
router.patch('/:id/note', authMiddleware, updateVisitNote);
router.patch('/:id/status', authMiddleware, updateScheduleStatus);
router.delete('/:id', authMiddleware, deleteVisitSchedule);

module.exports = router;
