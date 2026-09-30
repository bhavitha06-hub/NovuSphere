const express = require('express');
const router = express.Router();
const { signup, login } = require('../controllers/authController');

/**
 * Express Router:
 * A router object is an isolated instance of middleware and routes.
 * It groups related route endpoints together for better maintainability.
 */

// Route to register a new user
// POST /api/auth/signup
router.post('/signup', signup);

// Route to authenticate an existing user
// POST /api/auth/login
router.post('/login', login);

module.exports = router;
