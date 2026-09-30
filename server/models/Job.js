const mongoose = require('mongoose');

// The Job schema defines the properties of job postings stored in MongoDB.
const jobSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    skills: {
      type: [String], // Array of required skills (e.g. ['React', 'JavaScript', 'HTML', 'CSS'])
      required: [true, 'At least one required skill must be listed'],
    },
    experience: {
      type: String,
      required: [true, 'Experience requirement is required'], // e.g. "0-2 years", "1-3 years"
      trim: true,
    },
    salary: {
      type: String,
      required: [true, 'Salary details are required'], // e.g. "₹5 LPA – ₹8 LPA"
      trim: true,
    },
    totalApplicants: {
      type: Number,
      default: 0,
    },
    startDate: {
      type: String, // e.g. "01 October 2026"
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: String, // e.g. "15 October 2026"
      required: [true, 'End date is required'],
    },
    jobType: {
      type: String,
      default: 'Full-time', // e.g. 'Full-time', 'Part-time', 'Internship', 'Remote'
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Add text index to optimize keyword search queries across role, company, description, location
jobSchema.index({ role: 'text', company: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Job', jobSchema);
