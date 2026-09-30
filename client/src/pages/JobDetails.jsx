import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { jobService, applicationService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicantCount, setApplicantCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [applyLoading, setApplyLoading] = useState(false);
  const [error, setError] = useState('');
  const [applyError, setApplyError] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id, isAuthenticated]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await jobService.getJobById(id);
      setJob(data.job);
      setHasApplied(data.hasApplied);
      setApplicantCount(data.job.totalApplicants || 0);

      // If user is authenticated, double check application status
      if (isAuthenticated) {
        try {
          const statusRes = await applicationService.checkStatus(id);
          if (statusRes.hasApplied) {
            setHasApplied(true);
          }
        } catch (e) {
          console.error('Error checking user status:', e);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load job details.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { message: 'Please login to apply for this job.' },
      });
      return;
    }

    if (hasApplied) return;

    try {
      setApplyLoading(true);
      setApplyError('');
      await applicationService.applyForJob(id);

      setHasApplied(true);
      setApplicantCount((prev) => prev + 1);
      setShowModal(true);
    } catch (err) {
      if (err.message.includes('already applied')) {
        setHasApplied(true);
      }
      setApplyError(err.message || 'Failed to submit application.');
    } finally {
      setApplyLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading job details...</span>
        </div>
        <p className="mt-2 text-muted">Retrieving position specifications...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error || 'Job posting not found.'}
        </div>
        <Link to="/browse" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-1"></i> Back to Browse Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container">
        {/* Breadcrumb Navigation */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">
                Home
              </Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/browse" className="text-decoration-none text-muted">
                Browse Jobs
              </Link>
            </li>
            <li className="breadcrumb-item active text-dark fw-semibold" aria-current="page">
              {job.role}
            </li>
          </ol>
        </nav>

        <div className="row g-4">
          {/* Main Job Overview Card */}
          <div className="col-12 col-lg-8">
            <div className="bg-white p-4 p-md-5 rounded-4 border shadow-sm">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <h1 className="fw-bold text-dark h2 mb-1">{job.role}</h1>
                  <h5 className="text-primary fw-semibold d-flex align-items-center gap-2">
                    <i className="bi bi-building"></i>
                    <span>{job.company}</span>
                  </h5>
                </div>
                <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 fs-6">
                  {job.jobType || 'Full-time'}
                </span>
              </div>

              {/* Quick details chips */}
              <div className="d-flex flex-wrap gap-3 py-3 border-top border-bottom my-4">
                <div className="d-flex align-items-center gap-2 text-muted">
                  <i className="bi bi-geo-alt-fill text-danger fs-5"></i>
                  <div>
                    <div className="small text-uppercase fw-bold text-secondary">Location</div>
                    <span className="text-dark fw-semibold">{job.location}</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 text-muted">
                  <i className="bi bi-briefcase-fill text-primary fs-5"></i>
                  <div>
                    <div className="small text-uppercase fw-bold text-secondary">Experience</div>
                    <span className="text-dark fw-semibold">{job.experience}</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 text-muted">
                  <i className="bi bi-cash-stack text-success fs-5"></i>
                  <div>
                    <div className="small text-uppercase fw-bold text-secondary">Salary</div>
                    <span className="text-dark fw-semibold">{job.salary}</span>
                  </div>
                </div>
              </div>

              {/* Job Description */}
              <div className="mb-4">
                <h4 className="fw-bold text-dark mb-3">About the Role</h4>
                <p className="text-secondary" style={{ lineHeight: '1.8', fontSize: '1.05rem' }}>
                  {job.description}
                </p>
              </div>

              {/* Required Skills */}
              <div className="mb-4">
                <h4 className="fw-bold text-dark mb-3">Required Technical Skills</h4>
                <div className="d-flex flex-wrap gap-2">
                  {job.skills &&
                    job.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="badge bg-light text-dark border px-3 py-2 fs-6 fw-medium"
                      >
                        {skill}
                      </span>
                    ))}
                </div>
              </div>

              {/* Error Notification */}
              {applyError && (
                <div className="alert alert-danger my-3" role="alert">
                  <i className="bi bi-exclamation-circle-fill me-2"></i>
                  {applyError}
                </div>
              )}

              {/* Bottom Action */}
              <div className="pt-3 border-top d-flex align-items-center gap-3">
                {hasApplied ? (
                  <button type="button" className="btn btn-applied-grey px-4 py-2" disabled>
                    <i className="bi bi-check2-circle me-1"></i> Already Applied
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-apply-green px-4 py-2"
                    onClick={handleApply}
                    disabled={applyLoading}
                  >
                    {applyLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Applying...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-check me-2"></i> Apply Now
                      </>
                    )}
                  </button>
                )}
                <Link to="/browse" className="btn btn-outline-secondary px-3 py-2">
                  Back to List
                </Link>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Key Application Timeline & Insights */}
          <div className="col-12 col-lg-4">
            <div className="bg-white p-4 rounded-4 border shadow-sm mb-4">
              <h5 className="fw-bold text-dark mb-3">Application Summary</h5>

              <ul className="list-unstyled mb-4">
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Total Applicants</span>
                  <span className="fw-bold text-dark">{applicantCount}</span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Start Date</span>
                  <span className="fw-medium text-dark">{job.startDate}</span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">End Date</span>
                  <span className="fw-bold text-danger">{job.endDate}</span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Employment Type</span>
                  <span className="fw-medium text-dark">{job.jobType || 'Full-time'}</span>
                </li>
              </ul>

              {hasApplied ? (
                <div className="alert alert-secondary py-2 text-center small mb-0">
                  <i className="bi bi-info-circle me-1"></i>
                  You have already submitted an application for this position.
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-apply-green w-100 py-2 fw-semibold"
                  onClick={handleApply}
                  disabled={applyLoading}
                >
                  <i className="bi bi-send-check me-1"></i> Apply for this Job
                </button>
              )}
            </div>

            {/* AI Resume Check Card */}
            <div className="p-4 bg-success bg-opacity-10 rounded-4 border border-success border-opacity-25">
              <div className="d-flex align-items-center gap-2 mb-2 text-success">
                <i className="bi bi-magic fs-4"></i>
                <h6 className="fw-bold mb-0">Check Your Resume Match</h6>
              </div>
              <p className="text-secondary small mb-3">
                Want to know if your resume satisfies the required skills for this {job.role} role?
              </p>
              <Link to="/resume-analyzer" className="btn btn-success btn-sm w-100 fw-semibold">
                Analyze Resume Now
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showModal && (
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
                  You have successfully applied for <strong>{job.role}</strong> at{' '}
                  <strong>{job.company}</strong>.
                </p>
                <p className="text-muted small">
                  Your application is now under review. You can monitor your application records on your Profile page.
                </p>
              </div>
              <div className="modal-footer border-0 pb-4 justify-content-center">
                <button
                  type="button"
                  className="btn btn-success px-4 py-2 fw-semibold"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
                <Link
                  to="/applied-jobs"
                  className="btn btn-outline-secondary px-3 py-2 fw-semibold"
                  onClick={() => setShowModal(false)}
                >
                  View Applied Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
