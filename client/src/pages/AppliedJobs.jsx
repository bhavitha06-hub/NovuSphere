import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { applicationService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const AppliedJobs = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', {
        state: { message: 'Please log in to view your applied jobs.' },
      });
      return;
    }

    if (isAuthenticated) {
      fetchApplications();
    }
  }, [isAuthenticated, authLoading, navigate]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await applicationService.getMyApplications();
      setApplications(data.applications || []);
    } catch (err) {
      setError(err.message || 'Failed to retrieve applications.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Applied':
        return <span className="badge bg-primary px-3 py-2">Applied</span>;
      case 'Under Review':
        return <span className="badge bg-warning text-dark px-3 py-2">Under Review</span>;
      case 'Shortlisted':
        return <span className="badge bg-info text-dark px-3 py-2">Shortlisted</span>;
      case 'Selected':
        return <span className="badge bg-success px-3 py-2">Selected</span>;
      case 'Rejected':
        return <span className="badge bg-danger px-3 py-2">Rejected</span>;
      default:
        return <span className="badge bg-secondary px-3 py-2">{status || 'Applied'}</span>;
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading applications...</span>
        </div>
        <p className="mt-2 text-muted">Retrieving your applied job records...</p>
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h2 className="fw-bold text-dark mb-1">My Applied Jobs</h2>
            <p className="text-muted small mb-0">
              Track the status of all job positions you have submitted applications for.
            </p>
          </div>
          <Link to="/browse" className="btn btn-outline-success fw-semibold btn-sm">
            <i className="bi bi-search me-1"></i> Browse More Jobs
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        {/* Empty State */}
        {!error && applications.length === 0 && (
          <div className="text-center py-5 bg-white rounded-4 border p-4 shadow-sm">
            <div
              className="mx-auto mb-3 bg-light rounded-circle d-flex align-items-center justify-content-center text-muted"
              style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
            >
              <i className="bi bi-briefcase"></i>
            </div>
            <h4 className="fw-bold mb-2">No applications yet</h4>
            <p className="text-muted small mb-4" style={{ maxWidth: '420px', margin: '0 auto' }}>
              You haven't applied for any positions yet. Start browsing through available opportunities and apply in one click!
            </p>
            <Link to="/browse" className="btn btn-success px-4 py-2 fw-semibold">
              Explore Available Jobs
            </Link>
          </div>
        )}

        {/* Applications List */}
        {!error && applications.length > 0 && (
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light border-bottom">
                  <tr>
                    <th scope="col" className="py-3 px-4">Job Role & Company</th>
                    <th scope="col" className="py-3">Location</th>
                    <th scope="col" className="py-3">Salary</th>
                    <th scope="col" className="py-3">Applied Date</th>
                    <th scope="col" className="py-3 text-center">Status</th>
                    <th scope="col" className="py-3 text-end px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => {
                    const job = app.jobId;
                    const dateFormatted = new Date(app.applicationDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    });

                    return (
                      <tr key={app._id}>
                        <td className="py-3 px-4">
                          {job ? (
                            <>
                              <Link
                                to={`/jobs/${job._id}`}
                                className="fw-bold text-dark text-decoration-none d-block hover-primary"
                              >
                                {job.role}
                              </Link>
                              <span className="small text-muted d-flex align-items-center gap-1">
                                <i className="bi bi-building"></i>
                                {job.company}
                              </span>
                            </>
                          ) : (
                            <span className="text-muted fst-italic">Position no longer available</span>
                          )}
                        </td>
                        <td className="py-3 text-muted">
                          {job?.location || '—'}
                        </td>
                        <td className="py-3 text-success fw-semibold">
                          {job?.salary || '—'}
                        </td>
                        <td className="py-3 text-secondary small">
                          {dateFormatted}
                        </td>
                        <td className="py-3 text-center">
                          {getStatusBadge(app.status)}
                        </td>
                        <td className="py-3 text-end px-4">
                          {job && (
                            <Link
                              to={`/jobs/${job._id}`}
                              className="btn btn-outline-secondary btn-sm"
                            >
                              View Posting
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppliedJobs;
