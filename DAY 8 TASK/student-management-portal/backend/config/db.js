import mongoose from 'mongoose';

/**
 * Connects to MongoDB using Mongoose and the MONGO_URI environment variable.
 * Logs connection lifecycle events without crashing the API process if the
 * database is temporarily unreachable during local setup.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('MongoDB connection error: MONGO_URI is not defined in .env');
    return;
  }

  mongoose.connection.on('connected', () => {
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  });

  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB runtime error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.warn('Server will continue running; database-backed endpoints require MongoDB to be running.');
  }
};

export default connectDB;
