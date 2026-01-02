import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export default function CashboxPrintPage() {
  const today = new Date().toISOString().slice(0, 10);

  const [sales, setSales] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      // invoices
      const invSnap = await getDocs(
        query(collection(db, 'invoices'), where('date', '==', today))
      );

      const totalSales = invSnap.docs.reduce(
        (s, d) => s + (d.data().total || 0),
        0
      );

      // expenses
      const expSnap = await getDocs(
        query(collection(db, 'expenses'), where('date', '==', today))
      );

      const totalExpenses = expSnap.docs.reduce(
        (s, d) => s + (d.data().amount || 0),
        0
      );

      setSales(totalSales);
      setExpenses(totalExpenses);
      setLoading(false);

      // 🖨️ اطبع تلقائي
      setTimeout(() => window.print(), 500);
    }

    load();
  }, []);

  if (loading) return <p>تحضير التقرير...</p>;

  const net = sales - expenses;

  return (
    <div style={{ padding: 40, fontFamily: 'Arial' }}>
      <h1>🏷️ بيت الغسيل والكوي</h1>
      <h2>تقرير الصندوق اليومي</h2>

      <p>📅 التاريخ: {today}</p>

      <hr />

      <p>
        إجمالي المبيعات: <strong>{sales} JD</strong>
      </p>
      <p>
        إجمالي المصاريف: <strong>{expenses} JD</strong>
      </p>

      <hr />

      <h3>
        الصافي:{' '}
        <span style={{ color: net >= 0 ? 'green' : 'red' }}>{net} JD</span>
      </h3>

      <p style={{ marginTop: 40, fontSize: 12 }}>
        تم إنشاء التقرير تلقائيًا من النظام
      </p>
    </div>
  );
}
