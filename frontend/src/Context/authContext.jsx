
import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

import {
  saveAuthData,
  getAuthData,
  removeAuthData
} from '../services/storageService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [authData, setAuthData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Retrieve saved authentication data when the app starts
  useEffect(() => {
    const getSession = async () => {
      try {
        const data = await getAuthData();
        setAuthData(data);
      } catch (error) {
        console.log('Error retrieving session:', error);
        setAuthData(null);
      } finally {
        setLoading(false);
      }
    };

    getSession();
  }, []);

  // Login
  const login = async (data) => {
    await saveAuthData(data);
    setAuthData(data);
  };

  // Logout
  const logout = async () => {
    await removeAuthData();
    setAuthData(null);
  };

  return (
    <AuthContext.Provider
      value={{ authData, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
