const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const Job = require('../models/Job');
const User = require('../models/User');

/**
 * AI Resume Analyzer Controller:
 * 
 * Beginner-Friendly Rule-Based AI Engine:
 * 1. Reads text from PDF / DOCX / text files.
 * 2. Scans text with NLP keyword extraction dictionaries for Tech Skills, Education, and Experience.
 * 3. Compares detected skills against MongoDB job postings.
 * 4. Calculates match percentage and returns recommended jobs sorted highest to lowest.
 * 5. Structured so an external AI API (like Google Gemini API or OpenAI) can be easily integrated.
 */

// Skill dictionary containing common technologies, frameworks, and tools
const KNOWN_SKILLS = [
  'React', 'JavaScript', 'HTML', 'CSS', 'Node.js', 'Express.js', 'Express',
  'MongoDB', 'SQL', 'MySQL', 'PostgreSQL', 'Python', 'Java', 'Spring Boot',
  'Django', 'Flask', 'C++', 'C#', '.NET', 'TypeScript', 'Angular', 'Vue',
  'Bootstrap', 'Tailwind', 'Git', 'GitHub', 'Docker', 'AWS', 'REST API',
  'Data Analysis', 'Excel', 'Pandas', 'NumPy', 'Machine Learning', 'Linux',
  'PHP', 'Redux', 'jQuery', 'Next.js'
];

// Helper to extract text from an uploaded file
const extractTextFromFile = async (file) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (ext === '.pdf') {
    // Read PDF file buffer using pdf-parse
    const dataBuffer = fs.readFileSync(file.path);
    const pdfData = await pdfParse(dataBuffer);
    return pdfData.text || '';
  } else if (ext === '.docx') {
    // Read Word DOCX file using mammoth
    const docxResult = await mammoth.extractRawText({ path: file.path });
    return docxResult.value || '';
  } else if (ext === '.txt') {
    // Plain text file
    return fs.readFileSync(file.path, 'utf8');
  } else {
    // Fallback for other text formats
    return fs.readFileSync(file.path, 'utf8');
  }
};

// Helper function to extract skills from text
const extractSkills = (text) => {
  const foundSkills = [];
  const normalizedText = text.toLowerCase();

  KNOWN_SKILLS.forEach((skill) => {
    // Regex matching exact whole word boundaries (case insensitive)
    const escapedSkill = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
    if (regex.test(normalizedText)) {
      foundSkills.push(skill);
    }
  });

  return Array.from(new Set(foundSkills));
};

// Helper function to extract education info from text
const extractEducation = (text) => {
  const educationKeywords = [
    'B.Tech', 'B.E.', 'Bachelor of Technology', 'Bachelor of Engineering',
    'BCA', 'MCA', 'M.Tech', 'M.E.', 'B.Sc', 'M.Sc', 'Computer Science',
    'Information Technology', 'Electronics and Communication Engineering',
    'Electronics', 'Electrical', 'Mechanical Engineering', 'Diploma'
  ];

  const foundEdu = [];
  educationKeywords.forEach((keyword) => {
    const regex = new RegExp(`\\b${keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (regex.test(text)) {
      foundEdu.push(keyword);
    }
  });

  if (foundEdu.length > 0) {
    return foundEdu.join(', ');
  }

  // Check generic degree mention
  if (/bachelor|degree|undergraduate/i.test(text)) {
    return "Bachelor's Degree in Engineering / Technology";
  }

  return 'Not explicitly specified';
};

// Helper function to extract experience level from text
const extractExperience = (text) => {
  if (/fresher|0\s*years?|fresh\s*graduate|entry\s*level/i.test(text)) {
    return 'Fresher / 0 years';
  }

  const expMatch = text.match(/(\d+(\.\d+)?)\s*\+?\s*(years?|yrs?)\s*(of)?\s*(experience)?/i);
  if (expMatch) {
    return `${expMatch[1]} year(s) of experience`;
  }

  return 'Entry Level / Fresher';
};

/**
 * @route   POST /api/resume/upload
 * @desc    Upload resume file and extract text
 * @access  Private / Public (optionalAuth)
 */
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF, DOCX, or TXT resume file.',
      });
    }

    const text = await extractTextFromFile(req.file);

    // If user is logged in, optionally associate the file with user record
    if (req.user) {
      const user = await User.findById(req.user._id);
      if (user) {
        user.resume = req.file.filename;
        user.resumeText = text;
        await user.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully!',
      filename: req.file.filename,
      extractedTextLength: text.length,
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process resume file.',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/resume/analyze
 * @desc    Extract skills, education, experience, and match with MongoDB jobs
 * @access  Public (or Private)
 */
const analyzeResume = async (req, res) => {
  try {
    let resumeText = '';

    // If file was uploaded in this request
    if (req.file) {
      resumeText = await extractTextFromFile(req.file);
    } else if (req.body.resumeText) {
      // Or if raw text was passed directly
      resumeText = req.body.resumeText;
    } else if (req.user && req.user.resumeText) {
      // Or use previously uploaded resume text from logged-in user
      resumeText = req.user.resumeText;
    } else {
      return res.status(400).json({
        success: false,
        message: 'No resume file or text provided for analysis.',
      });
    }

    // 1. Extract parsed data
    const skillsFound = extractSkills(resumeText);
    const education = extractEducation(resumeText);
    const experience = extractExperience(resumeText);

    // 2. Fetch all active jobs from MongoDB
    const jobs = await Job.find({});

    // 3. Calculate match score for each job
    // Match formula: (Matching Skills Count / Required Skills Count) * 100%
    const recommendedJobs = jobs
      .map((job) => {
        const requiredSkills = job.skills || [];
        const matchingSkills = requiredSkills.filter((reqSkill) =>
          skillsFound.some(
            (found) => found.toLowerCase() === reqSkill.toLowerCase()
          )
        );

        let matchPercentage = 0;
        if (requiredSkills.length > 0) {
          matchPercentage = Math.round(
            (matchingSkills.length / requiredSkills.length) * 100
          );
        }

        return {
          job,
          matchingSkills,
          matchPercentage,
        };
      })
      // Filter out jobs with 0% match to keep recommendations relevant, or keep all sorted
      .sort((a, b) => b.matchPercentage - a.matchPercentage);

    // If logged in, update user skills with extracted skills if user has none
    if (req.user && skillsFound.length > 0) {
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { skills: { $each: skillsFound } },
        education: education !== 'Not explicitly specified' ? education : undefined,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        skillsFound,
        education,
        experience,
        totalJobsCompared: jobs.length,
        recommendedJobs,
      },
    });
  } catch (error) {
    console.error('Resume analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze resume.',
      error: error.message,
    });
  }
};

module.exports = {
  uploadResume,
  analyzeResume,
};
