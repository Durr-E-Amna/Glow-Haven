const mongoose = require('mongoose');
const path = require('path');

// Load .env explicitly with absolute path — guards against working directory issues
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri || (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://'))) {
    console.error('❌ MONGO_URI missing or invalid in server/.env');
    console.error('   Current value:', uri ? uri.substring(0, 40) + '…' : 'UNDEFINED');
    console.error('   Must start with mongodb:// or mongodb+srv://');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
