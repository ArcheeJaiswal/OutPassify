const OutpassRequest = require('../models/OutpassRequest');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// ==========================================
// Student Controller
// Handles all student outpass requests, history, and active passes
// ==========================================

// @desc    Create new outpass request
// @route   POST /api/outpass/request
// @access  Private/Student
// Create a new outpass request (Local, Home Leave, Emergency, Out of Station)
exports.createRequest = async (req, res) => {
  try {
    const { date, passType, returnDate, leaveTime, returnTime, destination, reason, emergencyContact, hostel } = req.body;

    const outpass = await OutpassRequest.create({
      student: req.user.id,
      date,
      passType,
      returnDate,
      leaveTime,
      returnTime,
      destination,
      reason,
      emergencyContact,
      hostel
    });

    // Notify admins
    if (process.env.EMAIL_USER) {
      const admins = await User.find({ role: 'admin' });
      const adminEmails = admins.map(a => a.email).join(', ');
      
      if (adminEmails) {
        await sendEmail({
          to: adminEmails,
          subject: 'New Outpass Request Pending',
          html: `<p>A new outpass request has been submitted to visit <strong>${destination}</strong>.</p>
                 <p>Date: ${date}</p>
                 <p>Please log in to the admin dashboard to review it.</p>`,
        });
      }
    }

    res.status(201).json(outpass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student's own requests
// @route   GET /api/outpass/my-requests
// @access  Private/Student
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await OutpassRequest.find({ student: req.user.id }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student's active pass
// @route   GET /api/outpass/my-active-pass
// @access  Private/Student
exports.getMyActivePass = async (req, res) => {
  try {
    // Find an approved or outside pass for today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const activePass = await OutpassRequest.findOne({
      student: req.user.id,
      status: 'approved',
      outStatus: { $in: ['not_left', 'outside'] },
      $or: [
        { date: { $gte: startOfDay } },
        { outStatus: 'outside' }
      ]
    }).sort({ createdAt: -1 });

    res.json(activePass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark reached safely
// @route   PUT /api/outpass/:id/reached
// @access  Private/Student
exports.markReachedSafely = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const outpass = await OutpassRequest.findOne({ _id: req.params.id, student: req.user.id });
    
    if (!outpass) return res.status(404).json({ message: 'Outpass not found' });
    if (outpass.outStatus !== 'outside') return res.status(400).json({ message: 'You must be outside to mark safely reached' });
    
    outpass.destinationReachedAt = Date.now();
    outpass.destinationCoordinates = { lat, lng };
    await outpass.save();
    
    res.json(outpass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a pending request
// @route   DELETE /api/outpass/:id
// @access  Private/Student
exports.deleteRequest = async (req, res) => {
  try {
    const outpass = await OutpassRequest.findOne({ _id: req.params.id, student: req.user.id });
    if (!outpass) return res.status(404).json({ message: 'Request not found' });
    if (outpass.status !== 'pending') return res.status(400).json({ message: 'Only pending requests can be deleted' });

    await OutpassRequest.deleteOne({ _id: req.params.id });
    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
