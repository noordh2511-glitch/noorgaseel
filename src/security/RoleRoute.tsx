import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

type Props = {
  allow: Array<'admin' | 'employee'>;
  children: JSX.Element;
};

export default function RoleRoute({ allow, children }: Props) {
  const { role, loading } = useAuth();

  if (loading) return null;

  if (!role || !allow.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
