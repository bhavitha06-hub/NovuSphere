const mongoose = require('mongoose');

// The Application schema tracks which user applied for which job.
// We use Mongoose references (ObjectId) to link to User and Job collections.
const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Refers to the 'User' model
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job', // Refers to the 'Job' model
      required: true,
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'],
      default: 'Applied',
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index ensures a user cannot apply for the same job multiple times
applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
