import axios from 'axios';

// Create axios instance with base URL
const API = axios.create({
  baseURL: '/api',
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (expired/invalid token) globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ===== Auth APIs =====
export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);
export const getMe = () => API.get('/auth/me');

// ===== Complaint APIs =====
export const createComplaint = (data) => API.post('/complaints', data);
export const getComplaints = () => API.get('/complaints');
export const getComplaintById = (id) => API.get(`/complaints/${id}`);
export const updateComplaint = (id, data) => API.put(`/complaints/${id}`, data);
export const getComplaintStats = () => API.get('/complaints/stats');

// ===== Assignment APIs =====
export const createAssignment = (data) => API.post('/assignments', data);
export const getMyAssignments = () => API.get('/assignments/my');
export const getAllAssignments = () => API.get('/assignments');
export const updateAssignment = (id, data) => API.put(`/assignments/${id}`, data);

// ===== User APIs =====
export const getUsers = () => API.get('/users');
export const getStaff = () => API.get('/users/staff');

// ===== Room APIs =====
export const getRooms = () => API.get('/rooms');
export const createRoom = (data) => API.post('/rooms', data);

// ===== Schedule APIs =====
export const getSchedules = () => API.get('/schedules');
export const createSchedule = (data) => API.post('/schedules', data);
export const updateSchedule = (id, data) => API.put(`/schedules/${id}`, data);
export const deleteSchedule = (id) => API.delete(`/schedules/${id}`);

export default API;
