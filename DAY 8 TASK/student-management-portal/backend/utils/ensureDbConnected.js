import mongoose from 'mongoose';
import ApiError from './ApiError.js';

/**
 * Throws a 503 ApiError when Mongoose is not currently connected to MongoDB.
 */
const ensureDbConnected = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is currently disconnected. Please ensure MongoDB is running and check MONGO_URI.'
    );
  }
};

export default ensureDbConnected;
