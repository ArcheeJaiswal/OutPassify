const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const seedUsers = async () => {
  try {
    await User.deleteMany(); // Clear existing users for a fresh start

    const users = [
      {
        name: 'Admin User',
        email: 'admin@campusgate.com',
        password: 'admin123',
        role: 'admin',
      },
      {
        name: 'Guard User',
        email: 'guard@campusgate.com',
        password: 'guard123',
        role: 'guard',
      },
      {
        name: 'Student User',
        email: 'student@campusgate.com',
        password: 'student123',
        role: 'student',
        rollNumber: 'CS2026',
        department: 'Computer Science',
        year: '3rd',
        phone: '1234567890'
      },
    ];

    await User.insertMany(users);
    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

seedUsers();
