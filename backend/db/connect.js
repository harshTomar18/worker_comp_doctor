import 'dotenv/config';
import mongoose from 'mongoose';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/workers_comp_db';

export async function connectDB() {
  await mongoose.connect(MONGODB_URI);
  return mongoose.connection;
}
