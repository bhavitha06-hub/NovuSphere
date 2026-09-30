import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import JobCard from '../components/JobCard';
import SearchBar from '../components/SearchBar';
import { jobService, applicationService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const BrowseJobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialLocation = searchParams.get('location') || '';
  const initialCategory = searchParams.get('category') || '';

  const { isAuthenticated } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  useEffect(() => {
    fetchJobs({
      search: initialSearch,
      location: initialLocation,
      category: initialCategory,
    });

    if (isAuthenticated) {
      fetchUserApplications();
    }
  }, [initialSearch, initialLocation, initialCategory, isAuthenticated]);

  const fetchJobs = async (params = {}) => {
    try {
      setLoading(true);
      setError('');
      const data = await jobService.getJobs(params);
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message || 'Failed to retrieve jobs.');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserApplications = async () => {
    try {
      const data = await applicationService.getMyApplications();
      const ids = new Set(
        (data.applications || []).map((app) =>
          typeof app.jobId === 'object' ? app.jobId?._id : app.jobId
        )
      );
      setAppliedJobIds(ids);
    } catch (err) {
      console.error('Error fetching applications:', err);
    }
  };

  const handleSearch = (filters) => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.location) params.location = filters.location;
    setSearchParams(params);
    fetchJobs(params);
  };

  const handleApplySuccess = (jobId) => {
    setAppliedJobIds((prev) => new Set([...prev, jobId]));
  };

  // Filter jobs by job type (Full-time, Remote, etc.)
  const displayedJobs = jobs.filter((job) => {
    if (filterType === 'All') return true;
    return job.jobType?.toLowerCase() === filterType.toLowerCase();
  });

  return (
    <div className="py-4">
      <div className="container">
        {/* Page Title & Search */}
        <div className="mb-4">
          <h2 className="fw-bold text-dark mb-1">Browse Available Positions</h2>
          <p className="text-muted small">
            Find and apply for opportunities matching your career path across top tech firms.
          </p>

          <div className="mt-3">
            <SearchBar
              onSearch={handleSearch}
              initialQuery={initialSearch}
              initialLocation={initialLocation}
            />
          </div>
        </div>

        {/* Filter bar */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 bg-white p-3 rounded-3 border">
          <div className="fw-semibold text-secondary small">
            Showing <span className="text-dark fw-bold">{displayedJobs.length}</span> job openings
          </div>

          <div className="d-flex align-items-center gap-2 mt-2 mt-sm-0">
            <span className="small text-muted fw-semibold">Job Type:</span>
            <div className="btn-group btn-group-sm" role="group">
              {['All', 'Full-time', 'Remote'].map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`btn ${
                    filterType === type ? 'btn-success' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setFilterType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading jobs...</span>
            </div>
            <p className="mt-2 text-muted">Retrieving active positions...</p>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="alert alert-danger" role="alert">
            <i className="bi bi-exclamation-octagon-fill me-2"></i>
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && displayedJobs.length === 0 && (
          <div className="text-center py-5 bg-white rounded-3 border p-4">
            <div
              className="mx-auto mb-3 bg-light rounded-circle d-flex align-items-center justify-content-center text-muted"
              style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
            >
              <i className="bi bi-search"></i>
            </div>
            <h5 className="fw-bold mb-1">No matching jobs found</h5>
            <p className="text-muted small mb-3">
              Try adjusting your search terms or clearing your location filter.
            </p>
            <button
              type="button"
              className="btn btn-outline-success btn-sm px-3"
              onClick={() => handleSearch({ search: '', location: '' })}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Jobs Grid */}
        {!loading && !error && displayedJobs.length > 0 && (
          <div className="row g-4">
            {displayedJobs.map((job) => (
              <div key={job._id} className="col-12 col-md-6 col-lg-4">
                <JobCard
                  job={job}
                  hasAppliedInitial={appliedJobIds.has(job._id)}
                  onApplySuccess={handleApplySuccess}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseJobs;
