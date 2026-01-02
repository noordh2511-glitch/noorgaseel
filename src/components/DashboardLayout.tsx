import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { role, logout } = useAuth();

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 220,
          background: '#111827',
          color: 'white',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <h3 style={{ marginBottom: 16 }}>🏷️ بيت الغسيل</h3>

        <Link to="/pos">
          <button style={btnStyle}>🧾 POS</button>
        </Link>

        <Link to="/workflow">
          <button style={btnStyle}>📦 Workflow</button>
        </Link>

        <Link to="/crm">
          <button style={btnStyle}>👥 CRM</button>
        </Link>

        {role === 'admin' && (
          <>
            <Link to="/delivery">
              <button style={btnStyle}>🚚 Delivery</button>
            </Link>

            <Link to="/finance">
              <button style={btnStyle}>📊 Finance</button>
            </Link>

            <Link to="/finance-reports">
              <button style={btnStyle}>📈 Reports</button>
            </Link>

            <Link to="/archive">
              <button style={btnStyle}>🗂️ Archive</button>
            </Link>

            <Link to="/audit">
              <button style={btnStyle}>🛡️ Audit</button>
            </Link>
          </>
        )}

        <div style={{ flex: 1 }} />

        <button onClick={logout} style={{ ...btnStyle, background: '#dc2626' }}>
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: 24, overflow: 'auto' }}>{children}</main>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px',
  background: '#1f2937',
  color: 'white',
  border: 'none',
  cursor: 'pointer',
  textAlign: 'left',
};
