import { useState } from 'react';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export default function CashboxPage() {
  const [amount, setAmount] = useState<number>(0);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  async function handleSave() {
    if (amount <= 0) {
      alert('أدخل مبلغ صحيح');
      return;
    }

    if (!reason.trim()) {
      alert('أدخل سبب الصرف');
      return;
    }

    try {
      setSaving(true);
      setSuccess('');

      await addDoc(collection(db, 'cashbox_movements'), {
        type: 'OUT', // 🔴 صرف
        source: 'MANUAL', // ✍️ إدخال يدوي
        amount,
        note: reason,
        createdAt: Timestamp.now(),
      });

      setSuccess('تم تسجيل المصروف بنجاح ✅');
      setAmount(0);
      setReason('');
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء حفظ المصروف');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        maxWidth: 500,
        background: '#fff',
        padding: 24,
        borderRadius: 12,
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
      }}
    >
      <h2 style={{ marginBottom: 20 }}>💸 صرف من الصندوق</h2>

      {/* Amount */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 6 }}>المبلغ (JD)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          min={0}
          style={{
            width: '100%',
            padding: 12,
            borderRadius: 6,
            border: '1px solid #ccc',
          }}
        />
      </div>

      {/* Reason */}
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', marginBottom: 6 }}>سبب الصرف</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="مثال: كهرباء، ماء، مواد تنظيف..."
          style={{
            width: '100%',
            padding: 12,
            minHeight: 90,
            borderRadius: 6,
            border: '1px solid #ccc',
          }}
        />
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          width: '100%',
          padding: 14,
          background: '#dc3545',
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          fontSize: 16,
          cursor: 'pointer',
        }}
      >
        {saving ? 'جارٍ الحفظ...' : 'تسجيل المصروف'}
      </button>

      {success && (
        <p
          style={{
            marginTop: 16,
            color: '#16a34a',
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          {success}
        </p>
      )}
    </div>
  );
}
