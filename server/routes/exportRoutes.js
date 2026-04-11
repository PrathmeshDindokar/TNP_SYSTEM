const express = require('express');
const router = express.Router();
const { generateExcel, generatePdf } = require('../controllers/exportController');
const { authMiddleware, roleCheck } = require('../middleware/auth'); // Ensure correct path

// POST /api/export/excel - Generate Excel report
router.post('/excel', authMiddleware, generateExcel);

// POST /api/export/pdf - Generate PDF report (admin/TPO only)
router.post('/pdf', authMiddleware, roleCheck('admin', 'TPO'), generatePdf);

module.exports = router;
