import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('sahulat_token');
      setUser(null);
    }
  }, []);

  useEffect(() => {
    (localStorage.getItem('sahulat_token') ? refresh() : Promise.resolve()).finally(() => setLoading(false));
  }, [refresh]);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    localStorage.setItem('sahulat_token', data.token);
    setUser(data.user);
    return data.user;
  };
  const login = (payload) => authenticate('/auth/login', payload);
  const register = (payload) => authenticate('/auth/register', payload);
  const logout = () => { localStorage.removeItem('sahulat_token'); setUser(null); };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</AuthContext.Provider>;
}
