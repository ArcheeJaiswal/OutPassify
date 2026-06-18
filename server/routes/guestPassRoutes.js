const express = require('express');
const router = express.Router();
const { 
  createGuestPass, 
  getMyGuestPasses, 
  getPendingPasses, 
  updatePassStatus, 
  scanPass,
  getHistoryPasses
} = require('../controllers/guestPassController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('student'), createGuestPass);
router.get('/my-passes', authorize('student'), getMyGuestPasses);

router.get('/pending', authorize('admin'), getPendingPasses);
router.get('/history', authorize('admin'), getHistoryPasses);
router.patch('/:id/status', authorize('admin'), updatePassStatus);

router.post('/scan', authorize('guard'), scanPass);

module.exports = router;
