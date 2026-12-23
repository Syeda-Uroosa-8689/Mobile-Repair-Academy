import { createContext, useContext, useEffect, useState } from 'react';
import { api, adminApi } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/**
 * Keeps track of who is signed in.
 *
 * The real login lives on the server as a session in MongoDB. The browser only
 * holds an HTTP-only cookie, which JavaScript cannot read. So on page refresh
 * we simply ask the server "who am I?" using that cookie.
 */
export function AuthProvider({ children }) {
  const [student, setStudent] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restore = async () => {
      // Both checks run in parallel. A 401 simply means "not signed in".
      const [studentResult, adminResult] = await Promise.allSettled([
        api.get('/auth/me'),
        adminApi.get('/auth/admin/me')
      ]);
      if (!active) return;
      if (studentResult.status === 'fulfilled') setStudent(studentResult.value.data.user);
      if (adminResult.status === 'fulfilled') setAdmin(adminResult.value.data.user);
      setLoading(false);
    };

    restore();
    return () => { active = false; };
  }, []);

  const loginStudent = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setStudent(data.user);
    return data;
  };

  const registerStudent = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    setStudent(data.user);
    return data;
  };

  const loginAdmin = async (email, password) => {
    const { data } = await adminApi.post('/auth/admin/login', { email, password });
    setAdmin(data.admin);
    return data;
  };

  // Logout asks the backend to delete the session, then clears React state.
  const logoutStudent = async () => {
    try { await api.post('/auth/logout'); } catch { /* already signed out */ }
    setStudent(null);
  };

  const logoutAdmin = async () => {
    try { await adminApi.post('/auth/admin/logout'); } catch { /* already signed out */ }
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ student, admin, loading, loginStudent, registerStudent, loginAdmin, logoutStudent, logoutAdmin, setStudent, setAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}
