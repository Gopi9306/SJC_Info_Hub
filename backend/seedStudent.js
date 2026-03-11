const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedStudent = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Check if student already exists
    const existingStudent = await User.findOne({ registerNumber: 'REG2026' });
    
    if (existingStudent) {
      console.log('Student user already exists!');
      process.exit();
    }

    const student = new User({
      name: 'Jane Smith',
      registerNumber: 'REG2026',
      dob: new Date('2005-08-15'), // Make sure this perfectly matches the value they will type in the date picker
      role: 'Student'
    });

    await student.save();
    console.log('Student user created successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding student:', error);
    process.exit(1);
  }
};

seedStudent();
