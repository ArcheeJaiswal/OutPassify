const mongoose = require('mongoose');

const movementLogSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  outpass: { type: mongoose.Schema.Types.ObjectId, ref: 'OutpassRequest', required: true },
  action: { type: String, enum: ['OUT', 'IN'], required: true },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  verificationMethod: { type: String, enum: ['QR_CODE', 'MANUAL'], default: 'QR_CODE' },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('MovementLog', movementLogSchema);
