const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Route files
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');
const adminRoutes = require('./routes/admin');
const guardRoutes = require('./routes/guard');
const settingsRoutes = require('./routes/settingsRoutes');
const guestPassRoutes = require('./routes/guestPassRoutes');
const reportRoutes = require('./routes/reportRoutes');

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/outpass', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/gate', guardRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/guest-passes', guestPassRoutes);
app.use('/api/reports', reportRoutes);

app.get('/', (req, res) => {
  res.send('CampusGate API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
