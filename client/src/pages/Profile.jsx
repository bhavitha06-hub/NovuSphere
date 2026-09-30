import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService, applicationService } from '../services/api';

const Profile = () => {
  const { user: authUser, updateUser, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    education: '',
    skills: '',
    experience: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', {
        state: { message: 'Please login to access your profile.' },
      });
      return;
    }

    if (isAuthenticated) {
      loadProfileAndApps();
    }
  }, [isAuthenticated, authLoading, navigate]);

  const loadProfileAndApps = async () => {
    try {
      setLoading(true);
      setError('');
      const [profileData, appData] = await Promise.all([
        userService.getProfile(),
        applicationService.getMyApplications(),
      ]);

      const u = profileData.user;
      setProfile(u);
      setApplications(appData.applications || []);

      setFormData({
        name: u.name || '',
        phone: u.phone || '',
        education: u.education || '',
        skills: Array.isArray(u.skills) ? u.skills.join(', ') : u.skills || '',
        experience: u.experience || '',
      });
    } catch (err) {
      setError(err.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      setSuccessMsg('');

      const res = await userService.updateProfile({
        name: formData.name,
        phone: formData.phone,
        education: formData.education,
        skills: formData.skills,
        experience: formData.experience,
      });

      setProfile(res.user);
      updateUser(res.user);
      setSuccessMsg('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setError(err.message || 'Failed to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading profile...</span>
        </div>
        <p className="mt-2 text-muted">Loading your profile data...</p>
      </div>
    );
  }

  const user = profile || authUser;

  return (
    <div className="py-5 bg-light flex-grow-1">
      <div className="container">
        {/* Alerts */}
        {successMsg && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            <i className="bi bi-check-circle-fill me-2"></i>
            {successMsg}
            <button
              type="button"
              className="btn-close"
              onClick={() => setSuccessMsg('')}
              aria-label="Close"
            ></button>
          </div>
        )}

        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
            <button
              type="button"
              className="btn-close"
              onClick={() => setError('')}
              aria-label="Close"
            ></button>
          </div>
        )}

        <div className="row g-4">
          {/* Left Column: Profile Card */}
          <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white mb-4">
              <div
                className="user-avatar-circle mx-auto mb-3"
                style={{ width: '84px', height: '84px', fontSize: '2rem' }}
              >
                {user?.name?.slice(0, 2).toUpperCase() || 'U'}
              </div>

              <h4 className="fw-bold text-dark mb-1">{user?.name}</h4>
              <p className="text-muted small mb-3">{user?.email}</p>

              <div className="d-flex justify-content-center gap-2 mb-4">
                <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2">
                  <i className="bi bi-patch-check-fill me-1"></i> Job Seeker
                </span>
              </div>

              {/* Action buttons */}
              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-outline-success fw-semibold"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <i className={`bi ${isEditing ? 'bi-x-lg' : 'bi-pencil-square'} me-1`}></i>
                  {isEditing ? 'Cancel Editing' : 'Edit Profile'}
                </button>

                <Link to="/resume-analyzer" className="btn btn-success fw-semibold">
                  <i className="bi bi-magic me-1"></i> AI Resume Analyzer
                </Link>

                <Link to="/applied-jobs" className="btn btn-outline-secondary fw-semibold">
                  <i className="bi bi-briefcase me-1"></i> View Applied Jobs ({applications.length})
                </Link>
              </div>
            </div>

            {/* Application Quick Stats */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h6 className="fw-bold text-dark mb-3">Application Statistics</h6>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Total Applications:</span>
                <span className="fw-bold text-dark">{applications.length}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Status:</span>
                <span className="badge bg-primary">Active</span>
              </div>
              <div className="d-flex justify-content-between py-2">
                <span className="text-muted small">Member Since:</span>
                <span className="text-dark small">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '2026'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Profile Details or Edit Form */}
          <div className="col-12 col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
              <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                <h4 className="fw-bold text-dark mb-0">
                  {isEditing ? 'Edit Profile Details' : 'Candidate Profile Details'}
                </h4>
                {!isEditing && (
                  <button
                    className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                    onClick={() => setIsEditing(true)}
                  >
                    <i className="bi bi-pencil"></i>
                    <span>Edit</span>
                  </button>
                )}
              </div>

              {isEditing ? (
                /* Edit Profile Form */
                <form onSubmit={handleSaveProfile}>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small text-secondary">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small text-secondary">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        name="phone"
                        className="form-control"
                        placeholder="e.g. +91 98765 43210"
                        value={formData.phone}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small text-secondary">
                        Education
                      </label>
                      <input
                        type="text"
                        name="education"
                        className="form-control"
                        placeholder="e.g. B.Tech in Computer Science and Engineering"
                        value={formData.education}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small text-secondary">
                        Technical Skills <span className="text-muted fw-normal">(comma-separated)</span>
                      </label>
                      <input
                        type="text"
                        name="skills"
                        className="form-control"
                        placeholder="e.g. React, JavaScript, Node.js, MongoDB, HTML, CSS"
                        value={formData.skills}
                        onChange={handleInputChange}
                      />
                      <div className="form-text small">
                        Enter skills separated by commas to improve your AI job recommendations.
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small text-secondary">
                        Experience Level
                      </label>
                      <input
                        type="text"
                        name="experience"
                        className="form-control"
                        placeholder="e.g. Fresher / 0-2 years"
                        value={formData.experience}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="col-12 d-flex gap-2 pt-3">
                      <button
                        type="submit"
                        className="btn btn-success px-4 py-2 fw-semibold"
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Saving...
                          </>
                        ) : (
                          'Save Changes'
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary px-3 py-2"
                        onClick={() => setIsEditing(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* Profile View Mode */
                <div>
                  <div className="row g-4 mb-4">
                    <div className="col-12 col-md-6">
                      <div className="text-muted small fw-semibold text-uppercase mb-1">
                        Full Name
                      </div>
                      <div className="fs-6 fw-bold text-dark">{user?.name || 'Not provided'}</div>
                    </div>

                    <div className="col-12 col-md-6">
                      <div className="text-muted small fw-semibold text-uppercase mb-1">
                        Email Address
                      </div>
                      <div className="fs-6 text-dark">{user?.email || 'Not provided'}</div>
                    </div>

                    <div className="col-12 col-md-6">
                      <div className="text-muted small fw-semibold text-uppercase mb-1">
                        Phone Number
                      </div>
                      <div className="fs-6 text-dark">{user?.phone || 'Not provided yet'}</div>
                    </div>

                    <div className="col-12 col-md-6">
                      <div className="text-muted small fw-semibold text-uppercase mb-1">
                        Experience
                      </div>
                      <div className="fs-6 text-dark">{user?.experience || 'Not specified'}</div>
                    </div>

                    <div className="col-12">
                      <div className="text-muted small fw-semibold text-uppercase mb-1">
                        Education
                      </div>
                      <div className="fs-6 text-dark">
                        {user?.education || 'No education details added yet'}
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="text-muted small fw-semibold text-uppercase mb-2">
                        Skills
                      </div>
                      <div className="d-flex flex-wrap gap-2">
                        {user?.skills && user.skills.length > 0 ? (
                          user.skills.map((skill, index) => (
                            <span key={index} className="badge bg-light text-dark border px-3 py-2">
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted small fst-italic">
                            No skills added yet. Click "Edit Profile" or analyze your resume to automatically extract your skills!
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="text-muted small fw-semibold text-uppercase mb-1">
                        Uploaded Resume
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-file-earmark-text fs-4 text-success"></i>
                        <span>{user?.resume || 'No resume uploaded yet.'}</span>
                        <Link to="/resume-analyzer" className="btn btn-outline-success btn-sm ms-2">
                          {user?.resume ? 'Upload New Resume' : 'Upload Resume'}
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Recent Applications Snippet */}
                  <div className="border-top pt-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="fw-bold text-dark mb-0">Recent Applications</h5>
                      <Link to="/applied-jobs" className="text-success small fw-semibold text-decoration-none">
                        View All ({applications.length})
                      </Link>
                    </div>

                    {applications.length === 0 ? (
                      <p className="text-muted small mb-0">
                        You have not applied for any jobs yet. Check out the{' '}
                        <Link to="/browse" className="text-success fw-semibold">
                          Browse Jobs
                        </Link>{' '}
                        page.
                      </p>
                    ) : (
                      <ul className="list-group list-group-flush">
                        {applications.slice(0, 3).map((app) => (
                          <li
                            key={app._id}
                            className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center"
                          >
                            <div>
                              <span className="fw-semibold text-dark">
                                {app.jobId?.role || 'Job Role'}
                              </span>
                              <span className="text-muted small ms-2">
                                ({app.jobId?.company || 'Company'})
                              </span>
                            </div>
                            <span className="badge bg-primary">{app.status || 'Applied'}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
