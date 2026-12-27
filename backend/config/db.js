import mongoose from 'mongoose';
import { seedInitialData } from '../utils/seedAdmin.js';

export const connectDB = async () => {
  mongoose.connection.on('error', (err) => {
    console.error(`[Database Error] ${err.message}`);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('[Database] MongoDB disconnected');
  });

  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dr_bharathi_homeo_care',
      {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000
      }
    );
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    await seedInitialData();
  } catch (error) {
    console.error(`[Database Error] Initial connection failed: ${error.message}`);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};
