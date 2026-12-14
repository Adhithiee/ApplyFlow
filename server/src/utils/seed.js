import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Application } from '../models/Application.js';
import { SAMPLE_APPLICATIONS } from './seedData.js';

async function seed() {
  try {
    await connectDB(env.mongoUri);
    await Application.deleteMany({});
    const created = await Application.insertMany(SAMPLE_APPLICATIONS);
    console.log(`Seeded ${created.length} sample applications.`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

seed();
