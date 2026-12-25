import dns from 'node:dns';
import mongoose from 'mongoose';

export async function connectDB(uri) {
  dns.setServers(['8.8.8.8', '8.8.4.4']);

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000
  });

  return mongoose.connection;
}