const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });
const OutpassRequest = require('./models/OutpassRequest');
require('./models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const reqs = await OutpassRequest.find({status: 'pending'});
  if (reqs.length > 0) {
     const req = reqs[0];
     req.status = 'approved';
     req.adminRemark = 'Test';
     req.approvedAt = Date.now();
     
     // add passcode and qr
     const crypto = require('crypto');
     const QRCode = require('qrcode');
     req.passCode = crypto.randomBytes(4).toString('hex').toUpperCase();
     req.qrData = await QRCode.toDataURL(JSON.stringify({passCode: req.passCode, id: req._id}));
     
     try {
       await req.save();
       console.log("Success");
     } catch (e) {
       console.log("Validation Error:", e.message);
     }
  } else {
     console.log("No pending requests");
  }
  process.exit();
}).catch(console.error);
