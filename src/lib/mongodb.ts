import mongoose from 'mongoose';

const mongooseCache = globalThis as typeof globalThis & {
  mongooseConnection?: Promise<typeof mongoose>;
};

export async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (mongooseCache.mongooseConnection) return mongooseCache.mongooseConnection;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI must be configured.');

  mongooseCache.mongooseConnection = mongoose.connect(uri);
  try {
    return await mongooseCache.mongooseConnection;
  } catch (error) {
    mongooseCache.mongooseConnection = undefined;
    throw error;
  }
}
