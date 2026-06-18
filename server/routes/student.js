const express = require('express');
const router = express.Router();
const { createRequest, getMyRequests, getMyActivePass, markReachedSafely, deleteRequest } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('student'));

router.post('/request', createRequest);
router.get('/my-requests', getMyRequests);
router.get('/my-active-pass', getMyActivePass);
router.put('/:id/reached', markReachedSafely);
router.delete('/:id', deleteRequest);

module.exports = router;
