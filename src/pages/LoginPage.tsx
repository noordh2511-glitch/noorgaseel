import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../security/AuthContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /* =========================
     A15: منع الوصول للـ login
     إذا المستخدم مسجّل
  ========================= */
  useEffect(() => {
    if (!user) return;

    if (user.role === 'admin') {
      navigate('/dashboard', { replace: true });
    } else {
      navigate('/pos', { replace: true });
    }
  }, [user, navigate]);

  /* =========================
     Handle Login
  ========================= */
  async function handleLogin() {
    if (!username || !password) {
      setError('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(username, password);
      // التحويل سيتم تلقائيًا من useEffect
    } catch (err: any) {
      if (err.message === 'USER_NOT_FOUND') {
        setError('اسم المستخدم غير موجود');
      } else if (err.message === 'WRONG_PASSWORD') {
        setError('كلمة المرور غير صحيحة');
      } else {
        setError('حدث خطأ غير متوقع');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#f5f6fa',
      }}
    >
      <div
        style={{
          width: 360,
          padding: 32,
          background: '#fff',
          borderRadius: 8,
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        }}
      >
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>تسجيل الدخول</h2>

        <input
          placeholder="اسم المستخدم"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{
            width: '100%',
            padding: 12,
            marginBottom: 12,
            border: '1px solid #ccc',
            borderRadius: 6,
          }}
        />

        <input
          type="password"
          placeholder="كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: '100%',
            padding: 12,
            marginBottom: 16,
            border: '1px solid #ccc',
            borderRadius: 6,
          }}
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: '100%',
            padding: 12,
            background: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 16,
          }}
        >
          {loading ? 'جارٍ الدخول...' : 'دخول'}
        </button>

        {error && (
          <p style={{ color: 'red', marginTop: 16, textAlign: 'center' }}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
