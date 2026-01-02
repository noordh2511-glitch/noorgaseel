import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type Customer = {
  id: string;
  name: string;
  phone: string;
};

export default function PaymentOnAccountPage() {
  /* =====================
     State
  ===================== */
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastBalance, setLastBalance] = useState(0);

  /* =====================
     Load Customers
  ===================== */
  useEffect(() => {
    async function loadCustomers() {
      const snap = await getDocs(collection(db, 'customers'));
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      setCustomers(data);
    }
    loadCustomers();
  }, []);

  /* =====================
     Load Last Balance
  ===================== */
  async function loadBalance(cid: string) {
    setLastBalance(0);

    const q = query(
      collection(db, 'customer_ledger'),
      where('customerId', '==', cid),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const snap = await getDocs(q);
    if (!snap.empty) {
      setLastBalance(Number(snap.docs[0].data().balance) || 0);
    }
  }

  /* =====================
     Save Payment
  ===================== */
  async function savePayment() {
    if (!customerId) return alert('اختر عميل');
    if (amount <= 0) return alert('أدخل مبلغ صحيح');

    const newBalance = lastBalance - amount;

    try {
      setLoading(true);

      await addDoc(collection(db, 'customer_ledger'), {
        customerId,
        type: 'PAYMENT',
        debit: 0,
        credit: amount,
        balance: newBalance,
        note: note || 'دفعة على الحساب',
        createdAt: Timestamp.now(),
      });

      alert('تم تسجيل الدفعة بنجاح ✅');
      setAmount(0);
      setNote('');
      setLastBalance(newBalance);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء الحفظ');
    } finally {
      setLoading(false);
    }
  }

  /* =====================
     UI
  ===================== */
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h2>دفعة على الحساب</h2>

      {/* Customer */}
      <select
        value={customerId}
        onChange={(e) => {
          setCustomerId(e.target.value);
          loadBalance(e.target.value);
        }}
        style={{ width: '100%', padding: 10, marginBottom: 12 }}
      >
        <option value="">اختر عميل</option>
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} — {c.phone}
          </option>
        ))}
      </select>

      {/* Balance */}
      {customerId && (
        <div
          style={{
            padding: 12,
            background: '#f8fafc',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
            marginBottom: 12,
          }}
        >
          الرصيد الحالي:{' '}
          <strong style={{ color: lastBalance > 0 ? '#dc2626' : '#059669' }}>
            {lastBalance} دينار
          </strong>
        </div>
      )}

      {/* Amount */}
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        placeholder="مبلغ الدفعة"
        style={{ width: '100%', padding: 10, marginBottom: 12 }}
      />

      {/* Note */}
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="ملاحظة (اختياري)"
        style={{ width: '100%', padding: 10, marginBottom: 12 }}
      />

      {/* Save */}
      <button
        onClick={savePayment}
        disabled={loading}
        style={{
          width: '100%',
          padding: 14,
          background: loading ? '#9ca3af' : '#16a34a',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          fontSize: 16,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'جاري الحفظ...' : 'تسجيل الدفعة'}
      </button>
    </div>
  );
}
