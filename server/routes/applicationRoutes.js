const express = require('express');
const router = express.Router();
const {
  applyJob,
  getMyApplications,
  checkApplicationStatus,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');

/**
 * Application Routes (Protected with JWT auth):
 * POST /api/applications/:jobId         - Apply for a job
 * GET  /api/applications/my-applications - View all jobs applied by the current user
 * GET  /api/applications/check/:jobId   - Check if current user already applied
 */

router.post('/:jobId', protect, applyJob);
router.get('/my-applications', protect, getMyApplications);
router.get('/check/:jobId', protect, checkApplicationStatus);

module.exports = router;
