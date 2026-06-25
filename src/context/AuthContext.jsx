import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Create the Auth Context
const AuthContext = createContext();

// Custom hook to use the Auth Context easily in any component
export const useAuth = () => {
  return useContext(AuthContext);
};

// Create the Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true); // True initially to check for saved logins
  const [error, setError] = useState(null);

  // Initialize Axios Instance
  // Uses Vite's environment variable, fallback to localhost for local dev
  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
  });

  // Automatically attach JWT token to every request if it exists
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // --- CORE AUTH FUNCTIONS ---

  // 1. Fetch User Data (Used for persistent login on page refresh)
  const fetchUser = async () => {
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch (err) {
      // If token is expired or invalid, force logout
      console.error('Session expired or invalid token');
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Register User
  const register = async (userData) => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await api.post('/auth/register', userData);
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data);
      return res.data; // Return data so the component can redirect
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      throw err; // Re-throw so the form can catch it
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Login User
  const login = async (userData) => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', userData);
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data);
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Logout User
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common['Authorization'];
  };

  // 5. Clear Errors
  const clearError = () => setError(null);

  // Run once on app mount to check if user is already logged in
  useEffect(() => {
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Context Value Object
  const contextValue = {
    user,
    token,
    isLoading,
    error,
    api, // Expose the configured axios instance for use in image uploads etc.
    register,
    login,
    logout,
    clearError
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;