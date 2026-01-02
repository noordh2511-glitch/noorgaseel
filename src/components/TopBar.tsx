import { Link } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function TopBar() {
  const { role, logout } = useAuth();

  return (
    <div
      style={{
        height: 56,
        background: '#1f2937',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        justifyContent: 'space-between',
      }}
    >
      <strong>🏷️ بيت الغسيل والكوي</strong>

      <div style={{ display: 'flex', gap: 10 }}>
        {/* Employee + Admin */}
        <Link to="/pos">
          <button>POS</button>
        </Link>

        <Link to="/workflow">
          <button>Workflow</button>
        </Link>

        <Link to="/crm">
          <button>CRM</button>
        </Link>

        {/* Admin only */}
        {role === 'admin' && (
          <>
            <Link to="/delivery">
              <button>Delivery</button>
            </Link>

            <Link to="/finance">
              <button>Finance</button>
            </Link>

            <Link to="/finance-reports">
              <button>Reports</button>
            </Link>

            <Link to="/archive">
              <button>Archive</button>
            </Link>

            <Link to="/audit">
              <button>Audit</button>
            </Link>
          </>
        )}

        <button onClick={logout} style={{ background: '#ef4444' }}>
          Logout
        </button>
      </div>
    </div>
  );
}
