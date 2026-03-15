import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// THIS IS THE FIX: interceptor runs before every single request
// it grabs the token fresh from localStorage each time
// so even after page refresh, the token is always attached
API.interceptors.request.use((config) => {
  const stored = localStorage.getItem('campusos_user');
  if (stored) {
    try {
      const userData = JSON.parse(stored);
      if (userData?.token) {
        config.headers.Authorization = `Bearer ${userData.token}`;
      }
    } catch (e) {
      // corrupted data in localStorage, ignore
    }
  }
  return config;
});

// auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

// skills
export const getAllSkills = (params) => API.get('/skills', { params });
export const getMySkills = () => API.get('/skills/my');
export const addSkill = (data) => API.post('/skills', data);
export const deleteSkill = (id) => API.delete(`/skills/${id}`);
export const requestSession = (data) => API.post('/skills/request', data);
export const getMySessions = () => API.get('/skills/sessions');
export const updateSessionStatus = (id, status) => API.put(`/skills/sessions/${id}`, { status });
export const rateSession = (id, data) => API.post(`/skills/sessions/${id}/rate`, data);

// planner
export const getSubjects = () => API.get('/planner/subjects');
export const addSubject = (data) => API.post('/planner/subjects', data);
export const updateSubject = (id, data) => API.put(`/planner/subjects/${id}`, data);
export const deleteSubject = (id) => API.delete(`/planner/subjects/${id}`);
export const markAttendance = (id, attended) => API.post(`/planner/subjects/${id}/attendance`, { attended });
export const getAssignments = () => API.get('/planner/assignments');
export const addAssignment = (data) => API.post('/planner/assignments', data);
export const toggleAssignment = (id) => API.put(`/planner/assignments/${id}/toggle`);
export const deleteAssignment = (id) => API.delete(`/planner/assignments/${id}`);

// expenses
export const getGroups = () => API.get('/expenses/groups');
export const createGroup = (data) => API.post('/expenses/groups', data);
export const getGroupExpenses = (id) => API.get(`/expenses/groups/${id}/expenses`);
export const addExpense = (groupId, data) => API.post(`/expenses/groups/${groupId}/expenses`, data);
export const getBalances = (id) => API.get(`/expenses/groups/${id}/balances`);
export const deleteExpense = (id) => API.delete(`/expenses/${id}`);

// dashboard
export const getDashboardData = () => API.get('/dashboard');
