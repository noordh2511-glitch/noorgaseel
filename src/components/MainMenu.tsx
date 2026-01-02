import { Link } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function MainMenu() {
  const { role, logout } = useAuth();

  return (
    <div
      style={{
        padding: 20,
        borderBottom: '1px solid #ddd',
        display: 'flex',
        gap: 10,
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      {/* Employee + Admin */}
      {(role === 'admin' || role === 'employee') && (
        <>
          <Link to="/pos">
            <button>🧾 POS</button>
          </Link>

          <Link to="/workflow">
            <button>📦 سير العمل</button>
          </Link>

          <Link to="/crm">
            <button>👥 CRM</button>
          </Link>
        </>
      )}

      {/* Admin only */}
      {role === 'admin' && (
        <>
          <Link to="/finance">
            <button>📊 المالية</button>
          </Link>

          <Link to="/finance-reports">
            <button>📈 التقارير</button>
          </Link>

          <Link to="/expenses">
            <button>💸 المصاريف</button>
          </Link>

          <Link to="/delivery">
            <button>🚚 التوصيل</button>
          </Link>

          <Link to="/driver-shift">
            <button>👤 وردية السائق</button>
          </Link>

          <Link to="/archive">
            <button>🗂️ الأرشيف</button>
          </Link>

          <Link to="/audit">
            <button>🛡️ Audit</button>
          </Link>
        </>
      )}

      <div style={{ marginLeft: 'auto' }}>
        <button onClick={logout}>🚪 خروج</button>
      </div>
    </div>
  );
}
