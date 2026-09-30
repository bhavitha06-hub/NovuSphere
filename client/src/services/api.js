import axios from 'axios';

// Base API configuration: uses environment variable when deployed, or localhost in development
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Request Interceptor: Automatically attach JWT token to every request if user is logged in
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('novusphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format error messages nicely
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// Authentication Services
export const authService = {
  signup: async (data) => {
    const res = await API.post('/auth/signup', data);
    return res.data;
  },
  login: async (data) => {
    const res = await API.post('/auth/login', data);
    return res.data;
  },
};

// Job Services
export const jobService = {
  getJobs: async (params = {}) => {
    const res = await API.get('/jobs', { params });
    return res.data;
  },
  getJobById: async (id) => {
    const res = await API.get(`/jobs/${id}`);
    return res.data;
  },
  createJob: async (jobData) => {
    const res = await API.post('/jobs', jobData);
    return res.data;
  },
};

// Application Services
export const applicationService = {
  applyForJob: async (jobId) => {
    const res = await API.post(`/applications/${jobId}`);
    return res.data;
  },
  getMyApplications: async () => {
    const res = await API.get('/applications/my-applications');
    return res.data;
  },
  checkStatus: async (jobId) => {
    const res = await API.get(`/applications/check/${jobId}`);
    return res.data;
  },
};

// User Profile Services
export const userService = {
  getProfile: async () => {
    const res = await API.get('/users/profile');
    return res.data;
  },
  updateProfile: async (profileData) => {
    const res = await API.put('/users/profile', profileData);
    return res.data;
  },
};

// Resume Analyzer Services
export const resumeService = {
  uploadResume: async (formData) => {
    const res = await API.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  analyzeResume: async (payload) => {
    // payload can be FormData (with file) or JSON object (with resumeText)
    const isFormData = payload instanceof FormData;
    const res = await API.post('/resume/analyze', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return res.data;
  },
};

export default API;
