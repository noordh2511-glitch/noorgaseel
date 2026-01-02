import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

type Role = 'admin' | 'employee';

export default function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: JSX.Element;
  allowedRoles?: Role[];
}) {
  const { user } = useAuth();

  /* 1️⃣ غير مسجّل دخول */
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  /* 2️⃣ مسجّل دخول لكن غير مخوّل */
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  /* 3️⃣ مسموح له */
  return children;
}
