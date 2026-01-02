import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  query,
  where,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../security/AuthContext';

export default function CashboxCloseDayPage() {
  const { user } = useAuth();

  const [totalIn, setTotalIn] = useState(0);
  const [totalOut, setTotalOut] = useState(0);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);
  const [alreadyClosed, setAlreadyClosed] = useState(false);

  useEffect(() => {
    loadToday();
  }, []);

  async function loadToday() {
    setLoading(true);

    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    /* check if already closed */
    const closeSnap = await getDocs(
      query(
        collection(db, 'cashbox_closures'),
        where('date', '==', start.toISOString().slice(0, 10))
      )
    );

    if (!closeSnap.empty) {
      setAlreadyClosed(true);
      setLoading(false);
      return;
    }

    /* load movements */
    const snap = await getDocs(
      query(
        collection(db, 'cashbox_movements'),
        where('createdAt', '>=', Timestamp.fromDate(start)),
        where('createdAt', '<=', Timestamp.fromDate(end))
      )
    );

    let inSum = 0;
    let outSum = 0;

    snap.docs.forEach((d) => {
      const data = d.data();
      if (data.type === 'IN') inSum += data.amount;
      if (data.type === 'OUT') outSum += data.amount;
    });

    setTotalIn(inSum);
    setTotalOut(outSum);
    setLoading(false);
  }

  async function closeDay() {
    if (!user) return;

    if (!confirm('هل أنت متأكد من إقفال يوم الصندوق؟')) return;

    try {
      setClosing(true);

      const today = new Date().toISOString().slice(0, 10);

      await addDoc(collection(db, 'cashbox_closures'), {
        date: today,
        totalIn,
        totalOut,
        net: totalIn - totalOut,
        closedAt: Timestamp.now(),
        closedBy: user.username,
      });

      alert('تم إقفال يوم الصندوق بنجاح 🔒');
      setAlreadyClosed(true);
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الإقفال');
    } finally {
      setClosing(false);
    }
  }

  if (loading) return <p>جاري التحميل...</p>;

  if (alreadyClosed) {
    return (
      <div>
        <h2>🔒 إقفال يوم الصندوق</h2>
        <p style={{ marginTop: 12, color: 'green', fontWeight: 'bold' }}>
          تم إقفال هذا اليوم مسبقًا
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 500 }}>
      <h2 style={{ marginBottom: 16 }}>🔒 إقفال يوم الصندوق</h2>

      <div style={card}>
        <div>إجمالي الداخل</div>
        <strong>{totalIn} JD</strong>
      </div>

      <div style={card}>
        <div>إجمالي الصرف</div>
        <strong>{totalOut} JD</strong>
      </div>

      <div style={{ ...card, background: '#f1f5f9' }}>
        <div>صافي الصندوق</div>
        <strong>{totalIn - totalOut} JD</strong>
      </div>

      <button
        onClick={closeDay}
        disabled={closing}
        style={{
          marginTop: 16,
          width: '100%',
          padding: 14,
          background: '#0f172a',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
        }}
      >
        {closing ? 'جارٍ الإقفال...' : 'إقفال اليوم'}
      </button>
    </div>
  );
}

const card: React.CSSProperties = {
  background: '#fff',
  padding: 16,
  borderRadius: 8,
  boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
  marginBottom: 10,
  display: 'flex',
  justifyContent: 'space-between',
};
