const mongoose = require('mongoose');

const outpassRequestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  passType: { type: String, enum: ['local', 'home_leave', 'emergency', 'out_of_station'], default: 'local' },
  returnDate: { type: Date },
  leaveTime: { type: String, required: true }, // Format: "HH:mm"
  returnTime: { type: String }, // Format: "HH:mm" (Optional now)
  destination: { type: String, required: true },
  reason: { type: String, required: true },
  emergencyContact: { type: String, required: true },
  additionalEmergencyContact: { type: String },
  hostel: { type: String, default: 'Not specified' },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'completed'], 
    default: 'pending' 
  },
  adminRemark: { type: String },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  passCode: { type: String, unique: true, sparse: true },
  qrData: { type: String },
  outStatus: { 
    type: String, 
    enum: ['not_left', 'outside', 'returned'], 
    default: 'not_left' 
  },
  markedOutAt: { type: Date },
  markedInAt: { type: Date },
  destinationReachedAt: { type: Date },
  destinationCoordinates: { type: Object }, // { lat, lng }
}, { timestamps: true });

module.exports = mongoose.model('OutpassRequest', outpassRequestSchema);
