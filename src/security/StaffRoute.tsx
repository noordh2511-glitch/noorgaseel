import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function StaffRoute({ children }: { children: JSX.Element }) {
  const { user, role, loading } = useAuth();

  if (loading) return <div>تحميل...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role !== 'admin' && role !== 'staff') return <Navigate to="/login" />;

  return children;
}
