import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileDropdown from './ProfileDropdown';

const Navbar = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleProfileClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate('/login', { state: { message: 'Please log in to view your profile.' } });
    }
  };

  return (
    <nav className="navbar navbar-expand-lg novusphere-navbar sticky-top">
      <div className="container">
        {/* Brand Logo */}
        <Link className="navbar-brand navbar-brand-logo" to="/">
          <span className="brand-badge">
            <i className="bi bi-briefcase-fill"></i>
          </span>
          <span>NOVUSPHERE</span>
        </Link>

        {/* Mobile Hamburger Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#novusphereNav"
          aria-controls="novusphereNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Nav Links & User Section */}
        <div className="collapse navbar-collapse" id="novusphereNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-lg-1">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/browse">
                Browse
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/resume-analyzer">
                <i className="bi bi-cpu me-1 text-success"></i>
                AI Resume Analyzer
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/profile"
                onClick={handleProfileClick}
              >
                My Profile
              </NavLink>
            </li>
          </ul>

          {/* Right-side Auth buttons or Profile Dropdown */}
          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
            {isAuthenticated ? (
              <ProfileDropdown />
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login" className="btn btn-outline-secondary px-3 py-1 fw-semibold btn-sm">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-success px-3 py-1 fw-semibold btn-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
