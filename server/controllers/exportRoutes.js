const express = require('express');
const router = express.Router();
const { generateExcel } = require('../controllers/exportController');
const { verifyToken, tpoOnly } = require('../middleware/auth');

// POST /api/export/excel - Generate Excel report (TPO/Admin only)
router.post('/excel', verifyToken, tpoOnly, generateExcel);

module.exports = router;