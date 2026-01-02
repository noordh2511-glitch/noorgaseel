import { useNavigate } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function LogoutButton() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        background: '#c0392b',
        color: 'white',
        border: 'none',
        padding: '8px 14px',
        borderRadius: 6,
        cursor: 'pointer',
      }}
    >
      تسجيل خروج
    </button>
  );
}
