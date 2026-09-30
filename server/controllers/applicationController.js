const Application = require('../models/Application');
const Job = require('../models/Job');

/**
 * @route   POST /api/applications/:jobId
 * @desc    Apply for a job posting
 * @access  Private (Requires JWT token)
 */
const applyJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id;

    // 1. Verify that the job exists in the database
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    // 2. Check if the user has already applied for this job in MongoDB
    const existingApplication = await Application.findOne({
      userId,
      jobId,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    // 3. Create the new Application record linking User and Job
    const application = await Application.create({
      userId,
      jobId,
      applicationDate: new Date(),
      status: 'Applied',
    });

    // 4. Increment the total applicant count for this job posting
    job.totalApplicants = (job.totalApplicants || 0) + 1;
    await job.save();

    res.status(201).json({
      success: true,
      message: 'Application Successful! You have successfully applied for this job.',
      application,
      totalApplicants: job.totalApplicants,
    });
  } catch (error) {
    console.error('Error applying for job:', error);

    // Handle MongoDB duplicate key error code 11000 gracefully
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to submit application. Please try again.',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/applications/my-applications
 * @desc    Get all applications submitted by the logged-in user
 * @access  Private (Requires JWT token)
 */
const getMyApplications = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all applications submitted by this user and populate job details
    const applications = await Application.find({ userId })
      .populate('jobId')
      .sort({ applicationDate: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve your applied jobs.',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/applications/check/:jobId
 * @desc    Check whether the logged-in user has applied for a specific job
 * @access  Private (Requires JWT token)
 */
const checkApplicationStatus = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id;

    const existingApplication = await Application.findOne({
      userId,
      jobId,
    });

    res.status(200).json({
      success: true,
      hasApplied: !!existingApplication,
      application: existingApplication || null,
    });
  } catch (error) {
    console.error('Error checking application status:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying application status.',
      error: error.message,
    });
  }
};

module.exports = {
  applyJob,
  getMyApplications,
  checkApplicationStatus,
};
