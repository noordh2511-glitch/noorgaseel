import { Link } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function AppMenu() {
  const { role } = useAuth();

  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {/* ===== Employee + Admin ===== */}
      <Link to="/pos">
        <button>🧾 POS</button>
      </Link>

      <Link to="/workflow">
        <button>📦 Workflow</button>
      </Link>

      <Link to="/crm">
        <button>👥 CRM</button>
      </Link>

      {/* ===== Admin Only ===== */}
      {role === 'admin' && (
        <>
          <Link to="/dashboard">
            <button>📊 Dashboard</button>
          </Link>

          <Link to="/finance">
            <button>💰 Finance</button>
          </Link>

          <Link to="/finance-reports">
            <button>📈 Reports</button>
          </Link>

          <Link to="/expenses">
            <button>💸 Expenses</button>
          </Link>

          <Link to="/audit">
            <button>🛡️ Audit</button>
          </Link>
        </>
      )}
    </div>
  );
}
