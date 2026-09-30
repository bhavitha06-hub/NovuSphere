import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import { jobService, applicationService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const POPULAR_CATEGORIES = [
  'Software Developer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Java Developer',
  'Python Developer',
  'React Developer',
];

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  // Fetch jobs and user applications
  useEffect(() => {
    fetchJobs();
    if (isAuthenticated) {
      fetchUserApplications();
    }
  }, [isAuthenticated, selectedCategory]);

  const fetchJobs = async (params = {}) => {
    try {
      setLoading(true);
      setError('');
      const queryParams = { ...params };
      if (selectedCategory) {
        queryParams.category = selectedCategory;
      }
      const data = await jobService.getJobs(queryParams);
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message || 'Failed to load jobs.');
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
      console.error('Error fetching user applied jobs:', err);
    }
  };

  const handleSearch = (searchParams) => {
    // Navigate to /browse with search query parameters or load directly
    navigate(
      `/browse?search=${encodeURIComponent(searchParams.search)}&location=${encodeURIComponent(
        searchParams.location
      )}`
    );
  };

  const handleCategoryClick = (category) => {
    if (selectedCategory === category) {
      setSelectedCategory(''); // Toggle off
    } else {
      setSelectedCategory(category);
    }
  };

  const handleApplySuccess = (jobId) => {
    setAppliedJobIds((prev) => new Set([...prev, jobId]));
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-wrapper text-center">
        <div className="container position-relative" style={{ zIndex: 1 }}>
          <span className="badge bg-success bg-opacity-25 text-white border border-success border-opacity-50 px-3 py-2 rounded-pill mb-3">
            <i className="bi bi-stars me-1 text-warning"></i> Empowering Tech Careers
          </span>

          <h1 className="hero-title mb-3">
            Find Your Next Opportunity with <span className="text-success">Novusphere</span>
          </h1>

          <p className="hero-subtitle">
            Discover jobs that match your skills, experience, and career goals.
          </p>

          {/* Search Bar Component */}
          <div className="my-4">
            <SearchBar onSearch={handleSearch} />
          </div>

          {/* Popular Categories */}
          <div className="mt-4 pt-2">
            <span className="text-light opacity-75 small fw-semibold d-block mb-2">
              Popular Searches:
            </span>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              {POPULAR_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Resume Analyzer Promo Banner */}
      <section className="bg-light py-4 border-bottom">
        <div className="container">
          <div className="p-4 bg-white rounded-4 shadow-sm border d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: '56px', height: '56px', fontSize: '1.6rem' }}
              >
                <i className="bi bi-cpu-fill"></i>
              </div>
              <div>
                <h5 className="fw-bold mb-1">Unsure which jobs match your resume?</h5>
                <p className="text-muted mb-0 small">
                  Upload your resume to our AI Analyzer to instantly detect your skills and calculate a match score against all active positions.
                </p>
              </div>
            </div>
            <Link to="/resume-analyzer" className="btn btn-success px-4 py-2 fw-semibold text-nowrap">
              <i className="bi bi-magic me-2"></i>
              Try AI Analyzer
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="fw-bold text-dark mb-1">
                {selectedCategory ? `${selectedCategory} Positions` : 'Featured Opportunities'}
              </h2>
              <p className="text-muted mb-0 small">
                Hand-picked roles from top technology companies looking for talented developers.
              </p>
            </div>
            <Link to="/browse" className="btn btn-outline-success fw-semibold btn-sm px-3">
              Browse All Jobs <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          {/* Loading and Error States */}
          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Loading jobs...</span>
              </div>
              <p className="mt-2 text-muted">Loading open job postings...</p>
            </div>
          )}

          {error && (
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </div>
          )}

          {/* Jobs Grid */}
          {!loading && !error && jobs.length === 0 && (
            <div className="text-center py-5 bg-white rounded-3 border">
              <i className="bi bi-briefcase text-muted fs-1 mb-2"></i>
              <h5 className="fw-bold">No jobs found</h5>
              <p className="text-muted small">Try selecting another category or check back later.</p>
            </div>
          )}

          {!loading && !error && jobs.length > 0 && (
            <div className="row g-4">
              {jobs.slice(0, 6).map((job) => (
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
      </section>
    </div>
  );
};

export default Home;
