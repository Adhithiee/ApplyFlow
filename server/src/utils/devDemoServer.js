import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Application } from '../models/Application.js';
import { SAMPLE_APPLICATIONS } from './seedData.js';

async function startDemoServer() {
  const mongoServer = await MongoMemoryServer.create();
  await connectDB(mongoServer.getUri());
  await Application.insertMany(SAMPLE_APPLICATIONS);
  console.log(
    `Connected to in-memory MongoDB (${SAMPLE_APPLICATIONS.length} sample applications loaded)`
  );

  const server = app.listen(env.port, () => {
    console.log(`ApplyFlow Demo API running at http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      await mongoServer.stop();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startDemoServer().catch((err) => {
  console.error('Demo server failed:', err.message);
  process.exit(1);
});
