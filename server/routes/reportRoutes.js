const express = require('express');
const router = express.Router();
const { exportReports } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.get('/export', protect, authorize('admin'), exportReports);

module.exports = router;
