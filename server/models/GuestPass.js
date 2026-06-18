const mongoose = require('mongoose');

const guestPassSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  guestName: { type: String, required: true },
  guestPhone: { type: String, required: true },
  relation: { type: String, required: true, default: 'Guest' },
  visitDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  passCode: { type: String, unique: true, sparse: true },
  qrData: { type: String },
  entryTime: { type: Date },
  exitTime: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('GuestPass', guestPassSchema);
