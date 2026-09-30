const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables from .env file
dotenv.config();

/**
 * ============================================================================
 * NOVUSPHERE BACKEND SERVER
 * ============================================================================
 * 
 * Beginner Guide to MERN Backend Architecture:
 * 
 * 1. Node.js:
 *    The JavaScript runtime environment that lets us run JS outside of the web browser.
 * 
 * 2. Express.js:
 *    A fast, unopinionated minimalist web framework for Node.js used to build RESTful APIs.
 * 
 * 3. MongoDB & Mongoose:
 *    MongoDB is the document database where all users, jobs, and applications are stored.
 *    Mongoose is the ODM (Object Data Modeling) library managing relationships and data schemas.
 * 
 * 4. REST API (Representational State Transfer):
 *    A design architecture where client applications (React) communicate with the server
 *    using standard HTTP methods:
 *    - GET    : Read/fetch data (e.g., GET /api/jobs)
 *    - POST   : Create new data (e.g., POST /api/applications/:jobId)
 *    - PUT    : Update existing data (e.g., PUT /api/users/profile)
 *    - DELETE : Remove data
 * 
 * 5. Middleware:
 *    Functions that have access to req (request), res (response), and next.
 *    Used for logging, CORS permissions, body parsing, and JWT authentication checks.
 * 
 * 6. Routes:
 *    Define URL path endpoints and map them to their corresponding controller functions.
 * 
 * 7. Controllers:
 *    Contain the actual business logic executed when a route is hit.
 * 
 * 8. Models:
 *    Define how data documents look in MongoDB and handle database queries.
 * ============================================================================
 */

// Initialize Express application
const app = express();

// Connect to MongoDB database
connectDB();

// Core Middleware
// CORS allows our React frontend (running on localhost:5173) to communicate with this API
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);

// Body parser middleware: parses incoming request payloads in JSON format into req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded resume files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Novusphere Job Portal Backend API is active and operational!',
    timestamp: new Date(),
  });
});

// Mount modular API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/resume', require('./routes/resumeRoutes'));

// 404 Route Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.originalUrl}`,
  });
});

// Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// Start Express HTTP Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`Novusphere Backend Server running on port ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}`);
  console.log(`Health Check: http://localhost:${PORT}/api/health`);
  console.log(`=========================================`);
});
