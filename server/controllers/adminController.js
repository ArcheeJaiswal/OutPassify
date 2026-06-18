const OutpassRequest = require('../models/OutpassRequest');
const MovementLog = require('../models/MovementLog');
const crypto = require('crypto');
const QRCode = require('qrcode');
const sendEmail = require('../utils/sendEmail');

// @desc    Get all requests
// @route   GET /api/admin/requests
// @access  Private/Admin
exports.getAllRequests = async (req, res) => {
  try {
    const requests = await OutpassRequest.find().populate('student', 'name email rollNumber department year').sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get pending requests
// @route   GET /api/admin/requests/pending
// @access  Private/Admin
// Get all pending outpass requests across the campus
exports.getPendingRequests = async (req, res) => {
  try {
    const requests = await OutpassRequest.find({ status: 'pending' }).populate('student', 'name email rollNumber department year').sort({ createdAt: 1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve request
// @route   PATCH /api/admin/requests/:id/approve
// @access  Private/Admin
exports.approveRequest = async (req, res) => {
  try {
    const outpass = await OutpassRequest.findById(req.params.id).populate('student');
    if (!outpass) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (outpass.status !== 'pending') {
      return res.status(400).json({ message: 'Request is already processed' });
    }

    const { adminRemark } = req.body;

    // Generate unique passCode
    const passCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    
    // Generate QR Data (can just be the passcode or a JSON payload)
    const qrPayload = JSON.stringify({ passCode, id: outpass._id });
    const qrData = await QRCode.toDataURL(qrPayload);

    outpass.status = 'approved';
    outpass.adminRemark = adminRemark;
    outpass.approvedBy = req.user.id;
    outpass.approvedAt = Date.now();
    outpass.passCode = passCode;
    outpass.qrData = qrData;

    const updatedOutpass = await outpass.save();

    if (process.env.EMAIL_USER && outpass.student?.email) {
      await sendEmail({
        to: outpass.student.email,
        subject: 'Outpass Request Approved',
        html: `<p>Dear ${outpass.student.name},</p>
               <p>Your outpass request to <strong>${updatedOutpass.destination}</strong> has been <strong>approved</strong>.</p>
               <p>Remarks: ${adminRemark || 'None'}</p>
               <p>You can view your QR code in your dashboard.</p>`,
      });
    }

    res.json(updatedOutpass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reject request
// @route   PATCH /api/admin/requests/:id/reject
// @access  Private/Admin
exports.rejectRequest = async (req, res) => {
  try {
    const outpass = await OutpassRequest.findById(req.params.id).populate('student');
    if (!outpass) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (outpass.status !== 'pending') {
      return res.status(400).json({ message: 'Request is already processed' });
    }

    const { adminRemark } = req.body;

    outpass.status = 'rejected';
    outpass.adminRemark = adminRemark;
    outpass.approvedBy = req.user.id;
    outpass.approvedAt = Date.now();

    const updatedOutpass = await outpass.save();

    if (process.env.EMAIL_USER && outpass.student?.email) {
      await sendEmail({
        to: outpass.student.email,
        subject: 'Outpass Request Rejected',
        html: `<p>Dear ${outpass.student.name},</p>
               <p>Your outpass request to <strong>${updatedOutpass.destination}</strong> has been <strong>rejected</strong>.</p>
               <p>Remarks: ${adminRemark || 'None'}</p>`,
      });
    }

    res.json(updatedOutpass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get currently out students
// @route   GET /api/admin/currently-out
// @access  Private/Admin
exports.getCurrentlyOut = async (req, res) => {
  try {
    const outpasses = await OutpassRequest.find({ outStatus: 'outside' }).populate('student', 'name email rollNumber department phone');
    res.json(outpasses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get full movement history
// @route   GET /api/admin/history
// @access  Private/Admin
exports.getHistory = async (req, res) => {
  try {
    const logs = await OutpassRequest.find({ markedOutAt: { $exists: true } })
      .populate('student', 'name rollNumber')
      .populate('approvedBy', 'name')
      .sort({ markedOutAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
