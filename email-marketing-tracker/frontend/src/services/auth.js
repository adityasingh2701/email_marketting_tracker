/**
 * Authentication service — signup, login, logout, and token management.
 */
import API from './api';

export const signup = async (username, email, password) => {
  const response = await API.post('/auth/signup', { username, email, password });
  return response.data;
};

export const login = async (email, password) => {
  const response = await API.post('/auth/login', { email, password });
  const { access_token } = response.data;
  localStorage.setItem('token', access_token);
  // Fetch user profile after login
  const userResponse = await API.get('/auth/me');
  localStorage.setItem('user', JSON.stringify(userResponse.data));
  return userResponse.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};
