import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PageLoader from './Spinner.jsx';

export default function ProtectedRoute({ role = 'student', children }) {
  const { student, admin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="min-h-screen bg-navy-950"><PageLoader label="Checking your session…" /></div>;
  if (role === 'admin') {
    if (!admin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
    return children;
  }
  if (!student) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}
