const express = require('express');
const router = express.Router();
const {
    getAllCompanies,
    getCompanyById,
    addCompany,
    updateCompanyField,
    updateCompany,
    deleteCompany,
    getFilterOptions,
    getDashboardStats
} = require('../controllers/masterCompanyController');
const { authMiddleware } = require('../middleware/auth');

// All routes accessible to authenticated users (TPO and User both have full access)
router.get('/', authMiddleware, getAllCompanies);
router.get('/filter-options', authMiddleware, getFilterOptions);
router.get('/stats', authMiddleware, getDashboardStats);
router.get('/:id', authMiddleware, getCompanyById);
router.post('/', authMiddleware, addCompany);
router.patch('/:id/field', authMiddleware, updateCompanyField); // Inline edit
router.put('/:id', authMiddleware, updateCompany); // Full update
router.delete('/:id', authMiddleware, deleteCompany);

module.exports = router;
