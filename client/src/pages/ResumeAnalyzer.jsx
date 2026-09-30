import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resumeService, applicationService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const SAMPLE_RESUMES = {
  frontend: `John Doe - Frontend Developer
Email: john.doe@example.com | Phone: +91 9876543210
Education: B.Tech in Computer Science and Engineering
Experience: Fresher / 0-1 years of experience in web development.
Technical Skills: JavaScript, React, HTML, CSS, Bootstrap, Git, GitHub.
Projects:
- Portfolio Web App: Built responsive single-page application using React and CSS.
- E-Commerce Store UI: Developed reusable UI components with React and JavaScript.`,
  backend: `Jane Smith - Backend Software Engineer
Email: jane.smith@example.com | Phone: +91 9123456789
Education: B.Tech in Information Technology
Experience: 2 years of experience building scalable backend microservices.
Technical Skills: Node.js, Express.js, MongoDB, SQL, Python, REST API, Git.
Projects:
- REST API Server: Developed secure authentication system with JWT and bcrypt.
- Payment Gateway Service: Engineered scalable Node.js microservice.`,
  fullstack: `Alex Kumar - Full Stack MERN Developer
Email: alex.kumar@example.com
Education: Bachelor of Technology in Electronics and Communication Engineering
Experience: 1 year of experience building end-to-end web applications.
Technical Skills: React, Node.js, Express, MongoDB, JavaScript, HTML, CSS, SQL, Git.
Projects:
- Job Portal: Full-stack MERN application with real-time job application tracking.`,
};

const ResumeAnalyzer = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [uploadMode, setUploadMode] = useState('file'); // 'file' or 'text'
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState('');
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [modalJob, setModalJob] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleSampleSelect = (type) => {
    setUploadMode('text');
    setResumeText(SAMPLE_RESUMES[type]);
    setError('');
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    if (uploadMode === 'file' && !file) {
      setError('Please select a PDF or DOCX file to analyze.');
      return;
    }

    if (uploadMode === 'text' && !resumeText.trim()) {
      setError('Please paste or type your resume content to analyze.');
      return;
    }

    try {
      setAnalyzing(true);
      let payload;

      if (uploadMode === 'file') {
        const formData = new FormData();
        formData.append('resume', file);
        payload = formData;
      } else {
        payload = { resumeText: resumeText.trim() };
      }

      const res = await resumeService.analyzeResume(payload);
      setAnalysisResult(res.data);
    } catch (err) {
      setError(err.message || 'Failed to analyze resume. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApplyFromRecommendation = async (job) => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { message: 'Please login to apply for this job.' },
      });
      return;
    }

    try {
      setApplyingJobId(job._id);
      await applicationService.applyForJob(job._id);
      setAppliedJobs((prev) => new Set([...prev, job._id]));
      setModalJob(job);
    } catch (err) {
      if (err.message.includes('already applied')) {
        setAppliedJobs((prev) => new Set([...prev, job._id]));
      }
      alert(err.message || 'Failed to apply.');
    } finally {
      setApplyingJobId(null);
    }
  };

  const getMatchScoreBadge = (score) => {
    if (score >= 70) {
      return (
        <span className="match-score-pill match-high">
          <i className="bi bi-star-fill text-success"></i>
          {score}% Match
        </span>
      );
    } else if (score >= 40) {
      return (
        <span className="match-score-pill match-medium">
          <i className="bi bi-star-half text-warning"></i>
          {score}% Match
        </span>
      );
    } else {
      return (
        <span className="match-score-pill match-low">
          <i className="bi bi-star text-danger"></i>
          {score}% Match
        </span>
      );
    }
  };

  return (
    <div className="py-5 bg-light flex-grow-1">
      <div className="container">
        {/* Title Header */}
        <div className="text-center mb-5">
          <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill mb-2">
            <i className="bi bi-magic me-1"></i> Smart Matching Technology
          </span>
          <h1 className="fw-bold text-dark">AI Resume Analyzer</h1>
          <p className="text-muted" style={{ maxWidth: '650px', margin: '0 auto' }}>
            Upload your resume to extract skills, education, and experience, and let our intelligent engine match you with the best available job openings.
          </p>
        </div>

        {/* Upload & Input Card */}
        <div className="row justify-content-center mb-5">
          <div className="col-12 col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
              {/* Tab Selector */}
              <div className="d-flex justify-content-center mb-4">
                <div className="btn-group" role="group">
                  <button
                    type="button"
                    className={`btn ${uploadMode === 'file' ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={() => setUploadMode('file')}
                  >
                    <i className="bi bi-file-earmark-arrow-up me-1"></i> Upload File (.PDF / .DOCX)
                  </button>
                  <button
                    type="button"
                    className={`btn ${uploadMode === 'text' ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={() => setUploadMode('text')}
                  >
                    <i className="bi bi-file-text me-1"></i> Paste Resume Text
                  </button>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleAnalyze}>
                {uploadMode === 'file' ? (
                  <div className="mb-4 text-center p-4 border border-2 border-dashed rounded-4 bg-light">
                    <i className="bi bi-cloud-arrow-up-fill text-success fs-1 mb-2 d-block"></i>
                    <h5 className="fw-bold mb-1">Upload Resume</h5>
                    <p className="text-muted small mb-3">
                      Supports PDF, DOCX, and TXT files (Max 10MB)
                    </p>

                    <input
                      type="file"
                      id="resumeFileInput"
                      className="form-control w-75 mx-auto"
                      accept=".pdf,.docx,.txt"
                      onChange={handleFileChange}
                    />

                    {file && (
                      <div className="mt-3 badge bg-white text-dark border p-2 d-inline-flex align-items-center gap-2">
                        <i className="bi bi-file-earmark-check text-success fs-6"></i>
                        <span>{file.name}</span>
                        <span className="text-muted small">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label className="form-label fw-semibold small text-secondary mb-0">
                        Paste Resume Content
                      </label>
                      <div className="dropdown">
                        <button
                          className="btn btn-sm btn-outline-secondary dropdown-toggle"
                          type="button"
                          data-bs-toggle="dropdown"
                        >
                          Load Sample Resume
                        </button>
                        <ul className="dropdown-menu">
                          <li>
                            <button
                              type="button"
                              className="dropdown-item"
                              onClick={() => handleSampleSelect('frontend')}
                            >
                              Frontend Developer Resume
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              className="dropdown-item"
                              onClick={() => handleSampleSelect('backend')}
                            >
                              Backend Engineer Resume
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              className="dropdown-item"
                              onClick={() => handleSampleSelect('fullstack')}
                            >
                              Full Stack MERN Resume
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <textarea
                      className="form-control"
                      rows="7"
                      placeholder="Paste your resume text here (education, skills, experience, projects)..."
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                    ></textarea>
                  </div>
                )}

                <div className="d-grid">
                  <button
                    type="submit"
                    className="btn btn-success py-3 fw-bold fs-6 d-flex align-items-center justify-content-center gap-2"
                    disabled={analyzing}
                  >
                    {analyzing ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status"></span>
                        <span>Extracting Skills & Matching Jobs...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-magic"></i>
                        <span>Analyze Resume</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Analysis Output Section */}
        {analysisResult && (
          <div>
            {/* Extracted Entities Grid */}
            <div className="row g-4 mb-5">
              {/* Skills Found */}
              <div className="col-12 col-md-4">
                <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
                  <div className="d-flex align-items-center gap-2 mb-3 text-success">
                    <i className="bi bi-tools fs-4"></i>
                    <h5 className="fw-bold mb-0">Skills Found</h5>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {analysisResult.skillsFound && analysisResult.skillsFound.length > 0 ? (
                      analysisResult.skillsFound.map((skill, index) => (
                        <span key={index} className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 fw-semibold">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted small">No specific technical skills detected.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Education Identified */}
              <div className="col-12 col-md-4">
                <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
                  <div className="d-flex align-items-center gap-2 mb-3 text-primary">
                    <i className="bi bi-mortarboard fs-4"></i>
                    <h5 className="fw-bold mb-0">Education</h5>
                  </div>
                  <p className="text-dark fw-semibold mb-0">
                    {analysisResult.education || 'Not specified in resume'}
                  </p>
                </div>
              </div>

              {/* Experience Identified */}
              <div className="col-12 col-md-4">
                <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
                  <div className="d-flex align-items-center gap-2 mb-3 text-info">
                    <i className="bi bi-briefcase fs-4"></i>
                    <h5 className="fw-bold mb-0">Experience</h5>
                  </div>
                  <p className="text-dark fw-semibold mb-0">
                    {analysisResult.experience || 'Entry Level / Fresher'}
                  </p>
                </div>
              </div>
            </div>

            {/* Recommended Jobs Header & Clarification */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-baseline flex-wrap gap-2">
                <h3 className="fw-bold text-dark mb-1">
                  Recommended Jobs for Your Resume ({analysisResult.recommendedJobs?.length || 0})
                </h3>
              </div>
              <p className="text-muted small mb-0">
                <i className="bi bi-info-circle me-1"></i>
                Note: Match percentage is an estimate based on comparing your resume's detected skills with the required technical competencies for each job.
              </p>
            </div>

            {/* Recommendations Grid */}
            <div className="row g-4">
              {analysisResult.recommendedJobs &&
                analysisResult.recommendedJobs.map(({ job, matchingSkills, matchPercentage }) => {
                  const isApplied = appliedJobs.has(job._id);

                  return (
                    <div key={job._id} className="col-12 col-md-6 col-lg-4">
                      <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white d-flex flex-column">
                        {/* Top: Score & Title */}
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div>
                            <h5 className="fw-bold mb-1">
                              <Link to={`/jobs/${job._id}`} className="text-decoration-none text-dark hover-primary">
                                {job.role}
                              </Link>
                            </h5>
                            <span className="text-primary small fw-semibold">
                              {job.company}
                            </span>
                          </div>
                          <div>{getMatchScoreBadge(matchPercentage)}</div>
                        </div>

                        {/* Location and Salary */}
                        <div className="d-flex gap-2 small text-muted mb-3">
                          <span>
                            <i className="bi bi-geo-alt text-danger me-1"></i>
                            {job.location}
                          </span>
                          <span>•</span>
                          <span className="text-success fw-semibold">
                            {job.salary}
                          </span>
                        </div>

                        {/* Matching Skills */}
                        <div className="mb-3">
                          <span className="small fw-bold text-secondary d-block mb-1">
                            Matching Skills:
                          </span>
                          <div className="d-flex flex-wrap gap-1">
                            {matchingSkills && matchingSkills.length > 0 ? (
                              matchingSkills.map((ms, idx) => (
                                <span key={idx} className="badge bg-success text-white py-1 px-2 small">
                                  ✓ {ms}
                                </span>
                              ))
                            ) : (
                              <span className="small text-muted fst-italic">
                                No direct skill matches
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Required Skills not yet matched */}
                        <div className="mb-4">
                          <span className="small text-muted d-block mb-1">
                            All Required Skills:
                          </span>
                          <div className="d-flex flex-wrap gap-1">
                            {job.skills?.map((sk, idx) => (
                              <span key={idx} className="badge bg-light text-secondary border small">
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-auto d-flex gap-2 pt-2 border-top">
                          <Link
                            to={`/jobs/${job._id}`}
                            className="btn btn-outline-secondary btn-sm w-50"
                          >
                            Details
                          </Link>

                          {isApplied ? (
                            <button className="btn btn-applied-grey btn-sm w-50" disabled>
                              Already Applied
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-apply-green btn-sm w-50"
                              onClick={() => handleApplyFromRecommendation(job)}
                              disabled={applyingJobId === job._id}
                            >
                              {applyingJobId === job._id ? 'Applying...' : 'Apply Now'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Modal for Application Success */}
        {modalJob && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)' }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                <div
                  className="modal-header border-0 bg-success text-white pt-4 pb-3"
                  style={{ borderTopLeftRadius: '16px', borderTopRightRadius: '16px' }}
                >
                  <div className="w-100 text-center">
                    <div
                      className="mx-auto mb-2 bg-white text-success rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: '60px', height: '60px', fontSize: '1.8rem' }}
                    >
                      <i className="bi bi-check-lg"></i>
                    </div>
                    <h4 className="modal-title fw-bold">Application Successful!</h4>
                  </div>
                </div>
                <div className="modal-body text-center p-4">
                  <p className="fs-5 text-dark mb-1">
                    You have successfully applied for <strong>{modalJob.role}</strong> at{' '}
                    <strong>{modalJob.company}</strong>.
                  </p>
                  <p className="text-muted small">
                    Your resume match was automatically included with your candidate submission.
                  </p>
                </div>
                <div className="modal-footer border-0 pb-4 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-success px-4 py-2 fw-semibold"
                    onClick={() => setModalJob(null)}
                  >
                    Continue Matching
                  </button>
                  <Link
                    to="/applied-jobs"
                    className="btn btn-outline-secondary px-3 py-2 fw-semibold"
                    onClick={() => setModalJob(null)}
                  >
                    View Applied Jobs
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
