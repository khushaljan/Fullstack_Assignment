import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/syncdoc');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Generic query function for MongoDB
const query = async (model, operation, ...args) => {
  try {
    switch (operation) {
      case 'find':
        return await model.find(...args);
      case 'findOne':
        return await model.findOne(...args);
      case 'findById':
        return await model.findById(...args);
      case 'create':
        return await model.create(...args);
      case 'updateOne':
        return await model.updateOne(...args);
      case 'updateMany':
        return await model.updateMany(...args);
      case 'findByIdAndUpdate':
        return await model.findByIdAndUpdate(...args);
      case 'deleteOne':
        return await model.deleteOne(...args);
      case 'deleteMany':
        return await model.deleteMany(...args);
      case 'findByIdAndDelete':
        return await model.findByIdAndDelete(...args);
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

export { connectDB, query };