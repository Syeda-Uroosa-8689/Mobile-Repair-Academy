import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';

let connectionPromise;

export async function databaseMiddleware(req, res, next) {
  try {
    if (!connectionPromise) {
      connectionPromise = connectDB(env.mongoUri).catch((error) => {
        connectionPromise = null;
        throw error;
      });
    }

    await connectionPromise;
    next();
  } catch (error) {
    next(error);
  }
}
