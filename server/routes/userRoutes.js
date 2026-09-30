const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

/**
 * User Profile Routes:
 * GET /api/users/profile - Retrieve authenticated user's profile
 * PUT /api/users/profile - Update user's profile information
 */

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

module.exports = router;
