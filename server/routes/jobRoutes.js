const express = require('express');
const router = express.Router();
const { getJobs, getJobById, createJob } = require('../controllers/jobController');
const { optionalAuth } = require('../middleware/authMiddleware');

/**
 * Job Routes:
 * GET  /api/jobs     - Fetch all jobs with optional ?search= & ?category= query params
 * GET  /api/jobs/:id - Fetch single job details (with optionalAuth to detect if user applied)
 * POST /api/jobs     - Create a new job listing
 */

router.get('/', getJobs);
router.get('/:id', optionalAuth, getJobById);
router.post('/', createJob);

module.exports = router;
