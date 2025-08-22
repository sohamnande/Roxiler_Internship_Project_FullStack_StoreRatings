// src/contexts/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode'; // Fixed: Named import for newer versions

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const userData = jwtDecode(token);
        // Check if token is expired
        if (userData.exp && userData.exp * 1000 < Date.now()) {
          console.log('Token expired');
          localStorage.removeItem('token');
          localStorage.removeItem('currentUser');
          setCurrentUser(null);
        } else {
          setCurrentUser(userData);
        }
      } catch (error) {
        console.error('Invalid token', error);
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        setCurrentUser(null);
      }
    }
    setLoading(false);
  }, []);

  const login = (token) => {
    try {
      const userData = jwtDecode(token);
      
      // Check if token is expired before setting it
      if (userData.exp && userData.exp * 1000 < Date.now()) {
        throw new Error('Token is expired');
      }
      
      localStorage.setItem('token', token);
      localStorage.setItem('currentUser', JSON.stringify(userData));
      setCurrentUser(userData);
    } catch (error) {
      console.error('Login failed - invalid token:', error);
      throw error;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
  };

  // Added token validation helper
  const isTokenValid = () => {
    const token = localStorage.getItem('token');
    if (!token) return false;
    
    try {
      const userData = jwtDecode(token);
      return userData.exp && userData.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  };

  const updatePassword = async (role, { oldPassword, newPassword }) => {
    const token = localStorage.getItem('token');
    if (!token || !isTokenValid()) {
      logout(); // Auto logout if token is invalid
      throw new Error('Unauthorized - please login again');
    }

    const endpoint =
      role === 'store_owner'
        ? 'http://localhost:3000/api/store-owner/password'
        : 'http://localhost:3000/api/users/password';

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 
          Authorization: `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to update password');
      }

      return await response.json();
    } catch (error) {
      // If it's a 401, logout the user
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        logout();
      }
      throw error;
    }
  };

  const value = {
    currentUser,
    login,
    logout,
    updatePassword,
    isTokenValid,
    loading, // Added loading to the context value
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};