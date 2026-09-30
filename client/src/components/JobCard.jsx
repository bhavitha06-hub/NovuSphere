import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { applicationService } from '../services/api';

const JobCard = ({ job, hasAppliedInitial = false, onApplySuccess }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [hasApplied, setHasApplied] = useState(hasAppliedInitial);
  const [applicantCount, setApplicantCount] = useState(job.totalApplicants || 0);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleApply = async (e) => {
    e.stopPropagation(); // Prevent triggering card navigation

    // 1. Check if user is logged in
    if (!isAuthenticated) {
      navigate('/login', {
        state: { message: 'Please login to apply for this job.' },
      });
      return;
    }

    if (hasApplied) return;

    try {
      setLoading(true);
      setErrorMessage('');
      const response = await applicationService.applyForJob(job._id);

      // Successfully applied
      setHasApplied(true);
      setApplicantCount((prev) => prev + 1);
      setShowModal(true);

      if (onApplySuccess) {
        onApplySuccess(job._id);
      }
    } catch (err) {
      if (err.message.includes('already applied')) {
        setHasApplied(true);
      }
      setErrorMessage(err.message || 'Failed to submit application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="job-card">
        {/* Top Header: Role and Company */}
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 className="job-role-title mb-1">
              <Link to={`/jobs/${job._id}`} className="text-decoration-none text-dark hover-primary">
                {job.role}
              </Link>
            </h5>
            <div className="job-company d-flex align-items-center gap-1">
              <i className="bi bi-building"></i>
              <span>{job.company}</span>
            </div>
          </div>
          <span className="badge bg-light text-dark border px-2 py-1">
            {job.jobType || 'Full-time'}
          </span>
        </div>

        {/* Location & Experience Badges */}
        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="job-badge d-flex align-items-center gap-1">
            <i className="bi bi-geo-alt-fill text-danger"></i>
            <span>{job.location}</span>
          </span>
          <span className="job-badge d-flex align-items-center gap-1">
            <i className="bi bi-briefcase-fill text-primary"></i>
            <span>{job.experience}</span>
          </span>
          <span className="job-badge d-flex align-items-center gap-1">
            <i className="bi bi-cash-stack text-success"></i>
            <span>{job.salary}</span>
          </span>
        </div>

        {/* Short Description */}
        <p className="text-secondary small mb-3 flex-grow-1" style={{ lineHeight: '1.5' }}>
          {job.description?.length > 130
            ? `${job.description.substring(0, 130)}...`
            : job.description}
        </p>

        {/* Skills Required */}
        {job.skills && job.skills.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-3">
            {job.skills.slice(0, 4).map((skill, index) => (
              <span key={index} className="skill-tag">
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="skill-tag text-muted">
                +{job.skills.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Application Timing & Applicants */}
        <div className="border-top pt-3 mb-3 small text-muted">
          <div className="d-flex justify-content-between mb-1">
            <span>
              <i className="bi bi-people me-1"></i> Total Applicants:
            </span>
            <strong className="text-dark">{applicantCount}</strong>
          </div>
          <div className="d-flex justify-content-between mb-1">
            <span>Start Date:</span>
            <span>{job.startDate}</span>
          </div>
          <div className="d-flex justify-content-between">
            <span>End Date:</span>
            <span className="text-danger fw-semibold">{job.endDate}</span>
          </div>
        </div>

        {/* Error message banner if any */}
        {errorMessage && (
          <div className="alert alert-danger py-1 px-2 small mb-2">{errorMessage}</div>
        )}

        {/* Bottom Actions: View Details & Apply Now button */}
        <div className="d-flex gap-2 mt-auto">
          <Link
            to={`/jobs/${job._id}`}
            className="btn btn-outline-secondary w-50 py-2 fw-semibold btn-sm d-flex align-items-center justify-content-center"
          >
            View Details
          </Link>

          {hasApplied ? (
            <button
              type="button"
              className="btn btn-applied-grey w-50 py-2 btn-sm"
              disabled
            >
              <i className="bi bi-check2-circle me-1"></i>
              Already Applied
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-apply-green w-50 py-2 btn-sm"
              onClick={handleApply}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                  Applying...
                </>
              ) : (
                <>
                  <i className="bi bi-send-check me-1"></i>
                  Apply Now
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Bootstrap Success Modal Pop-up */}
      {showModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-0 bg-success text-white pt-4 pb-3" style={{ borderTopLeftRadius: '16px', borderTopRightRadius: '16px' }}>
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
                  You have successfully applied for <strong>{job.role}</strong> at <strong>{job.company}</strong>.
                </p>
                <p className="text-muted small">
                  Your application has been recorded in MongoDB. You can track its status anytime in your Profile under "Applied Jobs".
                </p>
              </div>
              <div className="modal-footer border-0 pb-4 justify-content-center">
                <button
                  type="button"
                  className="btn btn-success px-4 py-2 fw-semibold"
                  onClick={() => setShowModal(false)}
                >
                  Got it, thanks!
                </button>
                <Link
                  to="/applied-jobs"
                  className="btn btn-outline-secondary px-3 py-2 fw-semibold"
                  onClick={() => setShowModal(false)}
                >
                  View My Applications
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default JobCard;
