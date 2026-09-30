const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { uploadResume, analyzeResume } = require('../controllers/resumeController');
const { optionalAuth } = require('../middleware/authMiddleware');

// Configure Multer storage to save uploaded resumes into the server/uploads directory
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const safeExt = path.extname(file.originalname);
    cb(null, 'resume-' + uniqueSuffix + safeExt);
  },
});

// File filter: accept PDF, DOCX, and TXT files
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.docx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only .pdf, .docx, and .txt files are allowed!'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB maximum file size
  fileFilter,
});

/**
 * Resume Routes:
 * POST /api/resume/upload  - Uploads a resume file (PDF, DOCX, TXT)
 * POST /api/resume/analyze - Analyzes resume text and returns matching jobs
 */
router.post('/upload', optionalAuth, upload.single('resume'), uploadResume);
router.post('/analyze', optionalAuth, upload.single('resume'), analyzeResume);

module.exports = router;
