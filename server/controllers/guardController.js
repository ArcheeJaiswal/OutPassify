const OutpassRequest = require('../models/OutpassRequest');
const MovementLog = require('../models/MovementLog');

// ==========================================
// Guard/Security Controller
// Handles QR scanning logic to mark students IN/OUT at the gate
// ==========================================

// Helper to parse "HH:mm" and set it on a specific Date object
const parseTimeOnDate = (dateObj, timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const newDate = new Date(dateObj);
  newDate.setHours(hours, minutes, 0, 0);
  return newDate;
};

// @desc    Verify code or QR data without action
// @route   POST /api/gate/verify-code
// @access  Private/Guard
exports.verifyCode = async (req, res) => {
  try {
    const { passCode } = req.body;
    const outpass = await OutpassRequest.findOne({ passCode, status: 'approved' }).populate('student', 'name rollNumber');
    
    if (!outpass) {
      return res.status(404).json({ message: 'Invalid or inactive pass code' });
    }

    res.json(outpass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Scan and mark IN/OUT
// @route   POST /api/gate/scan
// @access  Private/Guard
exports.scanPass = async (req, res) => {
  try {
    const { passCode, method } = req.body; // method: 'QR_CODE' or 'MANUAL'
    const outpass = await OutpassRequest.findOne({ passCode, status: 'approved' }).populate('student', 'name rollNumber');

    if (!outpass) {
      return res.status(404).json({ message: 'Invalid or inactive pass code' });
    }

    if (outpass.status === 'completed') {
      return res.status(400).json({ message: 'This pass has already been completed' });
    }

    const now = new Date();
    let action = '';

    if (outpass.outStatus === 'not_left') {
      outpass.outStatus = 'outside';
      outpass.markedOutAt = now;
      action = 'OUT';
    } else if (outpass.outStatus === 'outside') {
      outpass.outStatus = 'returned';
      outpass.markedInAt = now;
      outpass.status = 'completed'; // Mark as completed
      action = 'IN';
    } else {
      return res.status(400).json({ message: 'Pass already used completely' });
    }

    await outpass.save();

    // Create movement log
    const log = await MovementLog.create({
      student: outpass.student._id,
      outpass: outpass._id,
      action,
      verifiedBy: req.user.id,
      verificationMethod: method || 'QR_CODE'
    });

    res.json({ message: `Successfully marked ${action}`, outpass, log });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recent logs
// @route   GET /api/gate/recent-logs
// @access  Private/Guard
exports.getRecentLogs = async (req, res) => {
  try {
    const logs = await MovementLog.find({ verifiedBy: req.user.id })
      .populate('student', 'name rollNumber')
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
