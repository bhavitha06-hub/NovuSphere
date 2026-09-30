const mongoose = require('mongoose');

// Mongoose Schema defines the structure of documents within a MongoDB collection.
// Here we define the User schema which represents each registered user in Novusphere.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true, // Prevents duplicate email registrations in MongoDB
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    education: {
      type: String,
      default: '',
      trim: true,
    },
    skills: {
      type: [String], // Array of skill tags e.g. ["React", "Node.js", "MongoDB"]
      default: [],
    },
    experience: {
      type: String,
      default: '',
      trim: true,
    },
    resume: {
      type: String, // Filename or path to uploaded resume
      default: '',
    },
    resumeText: {
      type: String, // Stored parsed text from the resume for AI analysis
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt timestamps
  }
);

// Compile the schema into a Mongoose Model and export it.
// Models provide convenient CRUD methods like User.create(), User.findOne(), User.findById(), etc.
module.exports = mongoose.model('User', userSchema);
