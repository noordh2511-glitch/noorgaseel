import { useState } from 'react';
import { useAuth } from '../security/AuthContext';

export default function ManagerPinModal({
  onSuccess,
  onClose,
}: {
  onSuccess: () => void;
  onClose: () => void;
}) {
  const { loginAsAdmin } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  function submit() {
    if (loginAsAdmin(pin)) {
      onSuccess();
      onClose();
    } else {
      setError('PIN غير صحيح');
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ background: '#fff', padding: 20 }}>
        <h3>🔐 إدخال PIN المدير</h3>

        <input
          type="password"
          placeholder="PIN"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
        />

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <div>
          <button onClick={submit}>تأكيد</button>
          <button onClick={onClose}>إلغاء</button>
        </div>
      </div>
    </div>
  );
}
