import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProfileDropdown = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get initials for avatar circle
  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="dropdown">
      <button
        className="btn p-0 border-0 bg-transparent dropdown-toggle d-flex align-items-center gap-2"
        type="button"
        id="userProfileDropdown"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        <div className="user-avatar-circle" title={user?.name}>
          {getInitials(user?.name)}
        </div>
        <span className="d-none d-md-inline fw-semibold text-dark fs-6">
          {user?.name?.split(' ')[0]}
        </span>
      </button>

      <ul
        className="dropdown-menu dropdown-menu-end shadow-sm border-0 py-2 mt-2"
        aria-labelledby="userProfileDropdown"
        style={{ minWidth: '220px', borderRadius: '12px' }}
      >
        <li className="px-3 py-2 border-bottom mb-1">
          <div className="fw-bold text-dark text-truncate">{user?.name}</div>
          <div className="small text-muted text-truncate">{user?.email}</div>
        </li>

        <li>
          <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/profile">
            <i className="bi bi-person text-primary"></i>
            <span>View Profile</span>
          </Link>
        </li>

        <li>
          <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/applied-jobs">
            <i className="bi bi-briefcase text-success"></i>
            <span>Applied Jobs</span>
          </Link>
        </li>

        <li>
          <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/resume-analyzer">
            <i className="bi bi-magic text-warning"></i>
            <span>Resume Analyzer</span>
          </Link>
        </li>

        <li><hr className="dropdown-divider my-1" /></li>

        <li>
          <button
            className="dropdown-item py-2 text-danger d-flex align-items-center gap-2"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </li>
      </ul>
    </div>
  );
};

export default ProfileDropdown;
