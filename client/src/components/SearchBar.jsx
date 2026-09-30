import React, { useState } from 'react';

const SearchBar = ({ onSearch, initialQuery = '', initialLocation = '' }) => {
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ search: searchTerm.trim(), location: location.trim() });
    }
  };

  const handleClear = () => {
    setSearchTerm('');
    setLocation('');
    if (onSearch) {
      onSearch({ search: '', location: '' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="search-container-box">
      <div className="row g-2 align-items-center">
        {/* Keyword Search */}
        <div className="col-12 col-md-6 border-md-end">
          <div className="d-flex align-items-center px-2">
            <i className="bi bi-search text-muted fs-5 me-2"></i>
            <input
              type="text"
              className="form-control"
              placeholder="Search for jobs, skills, or companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Job role, skill, or company"
            />
          </div>
        </div>

        {/* Location Search */}
        <div className="col-12 col-md-4">
          <div className="d-flex align-items-center px-2">
            <i className="bi bi-geo-alt text-muted fs-5 me-2"></i>
            <input
              type="text"
              className="form-control"
              placeholder="Location (e.g. Hyderabad, Remote)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-label="Location"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="col-12 col-md-2 d-flex gap-2">
          <button type="submit" className="btn btn-success w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-1">
            <i className="bi bi-search"></i>
            <span>Search</span>
          </button>
          {(searchTerm || location) && (
            <button
              type="button"
              className="btn btn-outline-secondary py-2"
              onClick={handleClear}
              title="Clear search"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          )}
        </div>
      </div>
    </form>
  );
};

export default SearchBar;
