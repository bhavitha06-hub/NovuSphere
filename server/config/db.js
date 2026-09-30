const mongoose = require('mongoose');
const Job = require('../models/Job');
const sampleJobs = require('../sampleJobs.json');

/**
 * connectDB:
 * Connects our Node/Express application to MongoDB using the Mongoose ODM (Object Data Modeling) library.
 * 
 * Concept Explanation for Beginners:
 * - MongoDB is a NoSQL, document-based database where data is stored as JSON-like documents.
 * - Mongoose is an ODM library for Node.js that provides schema validation, type casting,
 *   and query building to interact with MongoDB cleanly and reliably.
 */
const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/novusphere';

  try {
    // Attempt standard connection to specified MongoDB URI (e.g., local MongoDB or MongoDB Atlas)
    console.log(`Connecting to MongoDB at: ${primaryUri}...`);
    const conn = await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 3000, // Quick timeout if local server is not running
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await autoSeedJobs();
  } catch (error) {
    console.warn(`Local MongoDB not detected (${error.message}). Initializing embedded in-memory MongoDB...`);
    try {
      // Fallback: Use MongoMemoryServer so the app runs out-of-the-box on machines without pre-installed MongoDB
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const memoryUri = mongod.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`Embedded MongoDB Connected: ${conn.connection.host} (${memoryUri})`);
      await autoSeedJobs();
    } catch (fallbackError) {
      console.error(`Failed to connect to MongoDB: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

/**
 * Automatically seeds the database with initial job postings if none exist yet.
 */
const autoSeedJobs = async () => {
  try {
    const count = await Job.countDocuments();
    if (count === 0) {
      console.log('No jobs found in database. Seeding initial 10 sample jobs for Novusphere...');
      await Job.insertMany(sampleJobs);
      console.log('Sample jobs successfully seeded into MongoDB!');
    } else {
      console.log(`Database already has ${count} job(s). Skipping seeding.`);
    }
  } catch (seedErr) {
    console.error('Error during auto-seeding jobs:', seedErr.message);
  }
};

module.exports = connectDB;
