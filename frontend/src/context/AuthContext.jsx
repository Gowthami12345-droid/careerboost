import { createContext, useContext, useEffect, useState } from 'react';
import { api, setToken, getStoredToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = localStorage.getItem('careerboost_user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setReady(true);
  }, []);

  async function login(email, password) {
    const { token, user } = await api.login({ email, password });
    setToken(token);
    localStorage.setItem('careerboost_user', JSON.stringify(user));
    setUser(user);
  }

  async function signup(name, email, password) {
    const { token, user } = await api.signup({ name, email, password });
    setToken(token);
    localStorage.setItem('careerboost_user', JSON.stringify(user));
    setUser(user);
  }

  function logout() {
    setToken(null);
    localStorage.removeItem('careerboost_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
