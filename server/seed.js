const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Job = require('./models/Job');
const sampleJobs = require('./sampleJobs.json');

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/novusphere';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for manual seeding...');

    await Job.deleteMany({});
    console.log('Cleared existing job postings.');

    await Job.insertMany(sampleJobs);
    console.log(`Successfully seeded ${sampleJobs.length} sample jobs into MongoDB!`);

    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
