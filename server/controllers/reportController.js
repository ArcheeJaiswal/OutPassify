const OutpassRequest = require('../models/OutpassRequest');
const { Parser } = require('json2csv');

// @desc    Export outpass requests to CSV
// @route   GET /api/reports/export
// @access  Private (Admin)
exports.exportReports = async (req, res) => {
  try {
    const outpasses = await OutpassRequest.find().populate('student', 'name rollNumber email');
    
    const fields = [
      { label: 'Outpass ID', value: '_id' },
      { label: 'Student Name', value: 'student.name' },
      { label: 'Roll Number', value: 'student.rollNumber' },
      { label: 'Email', value: 'student.email' },
      { label: 'Pass Type', value: 'passType' },
      { label: 'Date', value: 'date' },
      { label: 'Leave Time', value: 'leaveTime' },
      { label: 'Return Time', value: 'returnTime' },
      { label: 'Destination', value: 'destination' },
      { label: 'Status', value: 'status' },
      { label: 'Out Status', value: 'outStatus' }
    ];
    
    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(outpasses);
    
    res.header('Content-Type', 'text/csv');
    res.attachment('outpasses_report.csv');
    return res.send(csv);
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
};
