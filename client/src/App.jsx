import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import BrowseJobs from './pages/BrowseJobs';
import JobDetails from './pages/JobDetails';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import AppliedJobs from './pages/AppliedJobs';
import ResumeAnalyzer from './pages/ResumeAnalyzer';

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<BrowseJobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/applied-jobs" element={<AppliedJobs />} />
          <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
          
          {/* 404 Not Found Page */}
          <Route
            path="*"
            element={
              <div className="container py-5 text-center my-5">
                <h1 className="display-1 fw-bold text-success">404</h1>
                <h3 className="fw-bold text-dark mb-2">Page Not Found</h3>
                <p className="text-muted mb-4">
                  The page you're searching for does not exist or has been relocated.
                </p>
                <Link to="/" className="btn btn-success px-4 py-2">
                  <i className="bi bi-house-door me-1"></i> Return to Home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>

      {/* Global Novusphere Footer */}
      <footer className="novusphere-footer">
        <div className="container">
          <div className="row g-4 mb-4">
            <div className="col-12 col-md-4">
              <div className="navbar-brand-logo mb-2">
                <span className="brand-badge" style={{ width: '28px', height: '28px', fontSize: '0.9rem' }}>
                  <i className="bi bi-briefcase-fill"></i>
                </span>
                <span>NOVUSPHERE</span>
              </div>
              <p className="text-muted small mb-0">
                A simple and beginner-friendly Job Portal & AI Resume Analyzer built with the MERN stack.
              </p>
            </div>

            <div className="col-6 col-md-2">
              <h6 className="fw-bold text-dark mb-2 small text-uppercase">Navigation</h6>
              <ul className="list-unstyled small mb-0">
                <li className="mb-1"><Link to="/" className="text-decoration-none text-muted">Home</Link></li>
                <li className="mb-1"><Link to="/browse" className="text-decoration-none text-muted">Browse Jobs</Link></li>
                <li className="mb-1"><Link to="/resume-analyzer" className="text-decoration-none text-muted">Resume Analyzer</Link></li>
              </ul>
            </div>

            <div className="col-6 col-md-2">
              <h6 className="fw-bold text-dark mb-2 small text-uppercase">Account</h6>
              <ul className="list-unstyled small mb-0">
                <li className="mb-1"><Link to="/login" className="text-decoration-none text-muted">Login</Link></li>
                <li className="mb-1"><Link to="/signup" className="text-decoration-none text-muted">Sign Up</Link></li>
                <li className="mb-1"><Link to="/profile" className="text-decoration-none text-muted">My Profile</Link></li>
                <li className="mb-1"><Link to="/applied-jobs" className="text-decoration-none text-muted">Applied Jobs</Link></li>
              </ul>
            </div>

            <div className="col-12 col-md-4">
              <h6 className="fw-bold text-dark mb-2 small text-uppercase">MERN Technology Stack</h6>
              <div className="d-flex flex-wrap gap-1">
                <span className="badge bg-light text-secondary border">MongoDB</span>
                <span className="badge bg-light text-secondary border">Express.js</span>
                <span className="badge bg-light text-secondary border">React.js</span>
                <span className="badge bg-light text-secondary border">Node.js</span>
                <span className="badge bg-light text-secondary border">Bootstrap 5</span>
                <span className="badge bg-light text-secondary border">JWT Auth</span>
                <span className="badge bg-light text-secondary border">AI Analyzer</span>
              </div>
            </div>
          </div>

          <div className="border-top pt-3 d-flex flex-wrap justify-content-between align-items-center small text-muted">
            <div>© 2026 Novusphere Job Portal. All rights reserved.</div>
            <div>Built with React, Express, MongoDB, & Bootstrap.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
