import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

type Props = {
  allow: Array<'admin' | 'employee'>;
  children: ReactNode;
};

export default function RequireRole({ allow, children }: Props) {
  const { user, role, loading } = useAuth();

  if (loading) {
    return <div>تحميل...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!allow.includes(role)) {
    return <Navigate to="/pos" />;
  }

  return <>{children}</>;
}
