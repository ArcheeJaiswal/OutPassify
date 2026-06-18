const express = require('express');
const router = express.Router();
const { 
  getAllRequests, 
  getPendingRequests, 
  approveRequest, 
  rejectRequest, 
  getCurrentlyOut, 
  getHistory 
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/requests', getAllRequests);
router.get('/requests/pending', getPendingRequests);
router.patch('/requests/:id/approve', approveRequest);
router.patch('/requests/:id/reject', rejectRequest);
router.get('/currently-out', getCurrentlyOut);
router.get('/history', getHistory);

module.exports = router;
