const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedCustomAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ username: 'Gopi@Admin' });
    
    if (existingAdmin) {
      console.log('Gopi@Admin user already exists!');
      process.exit();
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Gopi@123', salt);

    const admin = new User({
      name: 'Gopinath',
      username: 'Gopi@Admin',
      password: hashedPassword,
      role: 'Admin'
    });

    await admin.save();
    console.log('Gopi@Admin user created successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding custom admin:', error);
    process.exit(1);
  }
};

seedCustomAdmin();
