import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import app from './app.js';

async function start() {
  try {
    await connectDB(env.mongoUri);
    console.log('MongoDB connected');
    const server = app.listen(env.port, () => console.log(`Mobile Repair Academy API listening on http://localhost:${env.port}`));
    const shutdown = (signal) => {
      console.log(`${signal} received, closing server...`);
      server.close(() => process.exit(0));
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}
start();
