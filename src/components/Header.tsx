import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const isAdmin = user.role === 'admin';

  return (
    <div
      style={{
        height: 64,
        background: '#1e293b',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
      }}
    >
      {/* Logo */}
      <strong style={{ fontSize: 16 }}>🏷️ بيت الغسيل والكوي</strong>

      {/* Navigation */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {isAdmin && (
          <Link to="/dashboard" style={linkStyle}>
            Dashboard
          </Link>
        )}

        <Link to="/pos" style={linkStyle}>
          POS
        </Link>

        <Link to="/workflow" style={linkStyle}>
          Workflow
        </Link>

        {isAdmin && (
          <>
            <Link to="/delivery" style={linkStyle}>
              Delivery
            </Link>

            <Link to="/driver-shift" style={linkStyle}>
              Driver Shift
            </Link>

            <Link to="/expenses" style={linkStyle}>
              Expenses
            </Link>

            <Link to="/finance" style={linkStyle}>
              Finance
            </Link>

            <Link to="/finance-reports" style={linkStyle}>
              Reports
            </Link>

            <Link to="/crm" style={linkStyle}>
              CRM
            </Link>

            <Link to="/archive" style={linkStyle}>
              Archive
            </Link>

            <Link to="/audit" style={linkStyle}>
              Audit
            </Link>
          </>
        )}

        {/* User Info */}
        <span style={{ opacity: 0.85 }}>
          {user.username} ({isAdmin ? 'مدير' : 'موظف'})
        </span>

        {/* Logout */}
        <button
          onClick={handleLogout}
          style={{
            padding: '6px 12px',
            background: '#dc3545',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          خروج
        </button>
      </div>
    </div>
  );
}

const linkStyle: React.CSSProperties = {
  color: '#fff',
  textDecoration: 'none',
  fontSize: 14,
};
