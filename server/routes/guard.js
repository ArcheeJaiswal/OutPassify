const express = require('express');
const router = express.Router();
const { verifyCode, scanPass, getRecentLogs } = require('../controllers/guardController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('guard', 'admin')); // Admins might act as guards

router.post('/verify-code', verifyCode);
router.post('/scan', scanPass);
router.get('/recent-logs', getRecentLogs);

module.exports = router;
