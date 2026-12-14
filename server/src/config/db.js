import mongoose from 'mongoose';

/**
 * Connect to MongoDB using Mongoose.
 * @param {string} uri
 */
export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

/**
 * Gracefully close the active MongoDB connection.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
