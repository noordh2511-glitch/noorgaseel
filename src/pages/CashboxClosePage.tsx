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

export default function CashboxClosePage() {
  const [salesTotal, setSalesTotal] = useState(0);
  const [expensesTotal, setExpensesTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);
  const [closed, setClosed] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const startTimestamp = Timestamp.fromDate(startOfDay);

      /* ===== Sales ===== */
      const invoicesSnap = await getDocs(
        query(
          collection(db, 'invoices'),
          where('createdAt', '>=', startTimestamp)
        )
      );

      let sales = 0;
      invoicesSnap.forEach((doc) => {
        sales += Number(doc.data().paidAmount || 0);
      });

      /* ===== Expenses ===== */
      const expensesSnap = await getDocs(
        query(
          collection(db, 'cashbox'),
          where('type', '==', 'EXPENSE'),
          where('createdAt', '>=', startTimestamp)
        )
      );

      let expenses = 0;
      expensesSnap.forEach((doc) => {
        expenses += Number(doc.data().amount || 0);
      });

      setSalesTotal(sales);
      setExpensesTotal(expenses);
      setLoading(false);
    }

    loadData();
  }, []);

  async function handleCloseDay() {
    if (!confirm('هل أنت متأكد من إقفال يوم الصندوق؟')) return;

    try {
      setClosing(true);

      await addDoc(collection(db, 'cashbox_closures'), {
        date: todayStr,
        salesTotal,
        expensesTotal,
        netTotal: salesTotal - expensesTotal,
        closedAt: Timestamp.now(),
      });

      setClosed(true);
      alert('تم إقفال يوم الصندوق بنجاح ✅');
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الإقفال');
    } finally {
      setClosing(false);
    }
  }

  if (loading) return <p>جاري التحميل...</p>;

  return (
    <div style={{ maxWidth: 500 }}>
      <h2 style={{ marginBottom: 20 }}>🔐 إقفال يوم الصندوق</h2>

      <div
        style={{
          background: '#fff',
          padding: 20,
          borderRadius: 10,
          boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
          display: 'grid',
          gap: 12,
        }}
      >
        <div>
          📅 التاريخ: <strong>{todayStr}</strong>
        </div>
        <div>
          💰 المبيعات: <strong>{salesTotal} JD</strong>
        </div>
        <div>
          💸 المصاريف: <strong>{expensesTotal} JD</strong>
        </div>

        <hr />

        <div style={{ fontSize: 18 }}>
          🧮 الرصيد النهائي:{' '}
          <strong
            style={{ color: salesTotal - expensesTotal >= 0 ? 'green' : 'red' }}
          >
            {salesTotal - expensesTotal} JD
          </strong>
        </div>

        <button
          onClick={handleCloseDay}
          disabled={closing || closed}
          style={{
            marginTop: 16,
            padding: 14,
            background: closed ? '#6b7280' : '#dc2626',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: closed ? 'not-allowed' : 'pointer',
          }}
        >
          {closed
            ? 'تم إقفال اليوم'
            : closing
            ? 'جارٍ الإقفال...'
            : 'إقفال اليوم'}
        </button>
      </div>
    </div>
  );
}
