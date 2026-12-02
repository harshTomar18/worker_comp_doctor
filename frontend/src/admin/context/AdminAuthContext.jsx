import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchAdminProfile,
  getAdminToken,
  loginAdmin,
  setAdminToken,
} from '../services/adminApi';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(Boolean(getAdminToken()));

  const logout = useCallback(() => {
    setAdminToken('');
    setAdmin(null);
  }, []);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setLoading(false);
      return;
    }

    fetchAdminProfile()
      .then((res) => setAdmin(res.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    const handleUnauth = () => logout();
    window.addEventListener('wcd-admin-unauthorized', handleUnauth);
    return () => window.removeEventListener('wcd-admin-unauthorized', handleUnauth);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const res = await loginAdmin(email, password);
    setAdminToken(res.token);
    setAdmin(res.user);
    return res.user;
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
