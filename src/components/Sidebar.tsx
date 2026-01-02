import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  function isActive(path: string) {
    return location.pathname === path;
  }

  const linkStyle = (active: boolean) => ({
    padding: '10px 14px',
    borderRadius: 6,
    background: active ? '#2563eb' : 'transparent',
    color: active ? '#fff' : '#e5e7eb',
    textDecoration: 'none',
    display: 'block',
    marginBottom: 4,
    cursor: 'pointer',
  });

  return (
    <div
      style={{
        width: 220,
        background: '#1e293b',
        padding: 16,
        color: '#fff',
        minHeight: 'calc(100vh - 60px)',
      }}
    >
      <Link to="/pos" style={linkStyle(isActive('/pos'))}>
        🧾 POS
      </Link>

      <Link to="/workflow" style={linkStyle(isActive('/workflow'))}>
        📦 سير العمل
      </Link>

      {user.role === 'admin' && (
        <>
          <Link to="/delivery" style={linkStyle(isActive('/delivery'))}>
            🚚 التوصيل
          </Link>

          <Link to="/driver-shift" style={linkStyle(isActive('/driver-shift'))}>
            👤 ورديات السائقين
          </Link>

          <Link to="/expenses" style={linkStyle(isActive('/expenses'))}>
            💸 المصاريف
          </Link>

          <Link to="/finance" style={linkStyle(isActive('/finance'))}>
            📊 المالية
          </Link>

          <Link
            to="/finance-reports"
            style={linkStyle(isActive('/finance-reports'))}
          >
            📈 التقارير
          </Link>

          <Link to="/crm" style={linkStyle(isActive('/crm'))}>
            👥 كشف حساب العملاء
          </Link>

          <Link to="/archive" style={linkStyle(isActive('/archive'))}>
            🗂️ أرشيف الفواتير
          </Link>

          <Link to="/audit" style={linkStyle(isActive('/audit'))}>
            🛡️ Audit Log
          </Link>
        </>
      )}
    </div>
  );
}
