const Job = require('../models/Job');
const Application = require('../models/Application');

/**
 * @route   GET /api/jobs
 * @desc    Get all jobs with optional multi-keyword search and category filtering
 * @access  Public
 */
const getJobs = async (req, res) => {
  try {
    const { search, category, location } = req.query;
    let query = {};

    // Build search conditions if search query string is provided
    if (search && search.trim() !== '') {
      const searchTerms = search.trim().split(/\s+/); // split by whitespace, e.g. "React Hyderabad" -> ["React", "Hyderabad"]
      
      // Each term can match in role, company, description, skills, or location
      const termConditions = searchTerms.map((term) => {
        const regex = new RegExp(term, 'i');
        return {
          $or: [
            { role: regex },
            { company: regex },
            { description: regex },
            { location: regex },
            { skills: regex },
          ],
        };
      });

      // Require all terms to match somewhere across the job fields (e.g., must match React AND Hyderabad)
      query.$and = termConditions;
    }

    // Filter by specific location if provided
    if (location && location.trim() !== '') {
      query.location = new RegExp(location.trim(), 'i');
    }

    // Filter by category/role if selected
    if (category && category.trim() !== '' && category !== 'All') {
      const catRegex = new RegExp(category.trim(), 'i');
      query.$or = [{ role: catRegex }, { skills: catRegex }];
    }

    // Fetch jobs from MongoDB sorted by latest first
    const jobs = await Job.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve jobs.',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/jobs/:id
 * @desc    Get a single job's full details by ID, optionally checking if user has already applied
 * @access  Public (with optional user context)
 */
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if ID is a valid MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.',
      });
    }

    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    // Check if logged in user has already applied for this job
    let hasApplied = false;
    if (req.user) {
      const existingApplication = await Application.findOne({
        userId: req.user._id,
        jobId: job._id,
      });
      if (existingApplication) {
        hasApplied = true;
      }
    }

    res.status(200).json({
      success: true,
      job,
      hasApplied,
    });
  } catch (error) {
    console.error('Error fetching job details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve job details.',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/jobs
 * @desc    Create a new job posting
 * @access  Public / Admin
 */
const createJob = async (req, res) => {
  try {
    const {
      role,
      company,
      location,
      description,
      skills,
      experience,
      salary,
      startDate,
      endDate,
      jobType,
    } = req.body;

    // Validate required fields
    if (
      !role ||
      !company ||
      !location ||
      !description ||
      !skills ||
      !experience ||
      !salary ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required job fields.',
      });
    }

    // Ensure skills is an array
    const skillsArray = Array.isArray(skills)
      ? skills
      : skills.split(',').map((s) => s.trim());

    const newJob = await Job.create({
      role,
      company,
      location,
      description,
      skills: skillsArray,
      experience,
      salary,
      startDate,
      endDate,
      jobType: jobType || 'Full-time',
    });

    res.status(201).json({
      success: true,
      message: 'Job posting created successfully!',
      job: newJob,
    });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create job posting.',
      error: error.message,
    });
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
};
