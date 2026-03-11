const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const checkIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Attempting to just clean indices and rebuild them safely from schema
    console.log("Dropping existing indexes...");
    try {
      await User.collection.dropIndexes();
      console.log("Indexes dropped. Rebuilding from Mongoose schema...");
      await User.syncIndexes();
      console.log("Indexes rebuilt successfully.");
    } catch(e) {
      console.error("Error rebuilding indices:", e);
    }
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
checkIndexes();
