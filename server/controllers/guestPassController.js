const GuestPass = require('../models/GuestPass');
const QRCode = require('qrcode');

// @desc    Create a new guest pass request
// @route   POST /api/guest-passes
// @access  Private (Student)
exports.createGuestPass = async (req, res) => {
  try {
    const { guestName, guestPhone, relation, visitDate } = req.body;
    
    const guestPass = await GuestPass.create({
      student: req.user.id,
      guestName,
      guestPhone,
      relation,
      visitDate
    });
    
    res.status(201).json(guestPass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get guest passes for a student
// @route   GET /api/guest-passes/my-passes
// @access  Private (Student)
exports.getMyGuestPasses = async (req, res) => {
  try {
    const passes = await GuestPass.find({ student: req.user.id }).sort({ createdAt: -1 });
    res.json(passes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all pending guest passes
// @route   GET /api/guest-passes/pending
// @access  Private (Admin)
exports.getPendingPasses = async (req, res) => {
  try {
    const passes = await GuestPass.find({ status: 'pending' }).populate('student', 'name rollNumber hostel').sort({ createdAt: -1 });
    res.json(passes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all guest passes that have been used
// @route   GET /api/guest-passes/history
// @access  Private (Admin)
exports.getHistoryPasses = async (req, res) => {
  try {
    const passes = await GuestPass.find({ entryTime: { $exists: true } }).populate('student', 'name rollNumber hostel').sort({ entryTime: -1 });
    res.json(passes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or reject a guest pass
// @route   PATCH /api/guest-passes/:id/status
// @access  Private (Admin)
exports.updatePassStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const pass = await GuestPass.findById(req.params.id);
    
    if (!pass) return res.status(404).json({ message: 'Guest pass not found' });
    
    pass.status = status;
    
    if (status === 'approved') {
      const passCode = 'GP-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      const qrData = JSON.stringify({ type: 'guest_pass', passCode });
      const qrImage = await QRCode.toDataURL(qrData);
      
      pass.passCode = passCode;
      pass.qrData = qrImage;
    }
    
    await pass.save();
    res.json(pass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Scan a guest pass QR code
// @route   POST /api/guest-passes/scan
// @access  Private (Guard)
exports.scanPass = async (req, res) => {
  try {
    const { passCode } = req.body;
    const pass = await GuestPass.findOne({ passCode, status: 'approved' }).populate('student', 'name rollNumber hostel');
    
    if (!pass) return res.status(404).json({ message: 'Invalid or unapproved pass code' });
    
    if (!pass.entryTime) {
      pass.entryTime = new Date();
      await pass.save();
      return res.json({ message: 'Guest Entry recorded successfully', pass, action: 'entry' });
    } else if (!pass.exitTime) {
      pass.exitTime = new Date();
      await pass.save();
      return res.json({ message: 'Guest Exit recorded successfully', pass, action: 'exit' });
    } else {
      return res.status(400).json({ message: 'This guest pass has already been used for entry and exit.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
