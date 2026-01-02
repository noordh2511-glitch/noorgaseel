import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type ReportTotals = {
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  remaining: number;
};

export default function ReportsPage() {
  /* =====================
     State
  ===================== */
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [totals, setTotals] = useState<ReportTotals | null>(null);

  /* =====================
     Helpers
  ===================== */
  function toTimestamp(date: string, end = false) {
    const d = new Date(date);
    if (end) d.setHours(23, 59, 59, 999);
    else d.setHours(0, 0, 0, 0);
    return Timestamp.fromDate(d);
  }

  /* =====================
     Load Report
  ===================== */
  async function loadReport() {
    if (!fromDate || !toDate) {
      alert('اختر تاريخ البداية والنهاية');
      return;
    }

    setLoading(true);

    try {
      const q = query(
        collection(db, 'invoices'),
        where('createdAt', '>=', toTimestamp(fromDate)),
        where('createdAt', '<=', toTimestamp(toDate, true)),
        where('status', '!=', 'VOID')
      );

      const snap = await getDocs(q);

      const totals: ReportTotals = {
        count: 0,
        subtotal: 0,
        discount: 0,
        total: 0,
        paid: 0,
        remaining: 0,
      };

      snap.docs.forEach((d) => {
        const data = d.data();
        totals.count += 1;
        totals.subtotal += Number(data.subtotal) || 0;
        totals.discount += Number(data.discountAmount) || 0;
        totals.total += Number(data.total) || 0;
        totals.paid += Number(data.paidAmount) || 0;
        totals.remaining += Number(data.remainingAmount) || 0;
      });

      setTotals(totals);
    } catch (err) {
      console.error(err);
      alert('خطأ أثناء تحميل التقرير');
    } finally {
      setLoading(false);
    }
  }

  /* =====================
     UI
  ===================== */
  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: 20 }}>
      <h2>التقارير</h2>

      {/* اختيار الفترة */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <button
          onClick={loadReport}
          disabled={loading}
          style={{
            padding: '8px 16px',
            background: '#2563eb',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
          }}
        >
          عرض
        </button>
      </div>

      {/* النتائج */}
      {totals && (
        <div
          style={{
            padding: 16,
            background: '#f8fafc',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
          }}
        >
          <Row label="عدد الفواتير" value={totals.count} />
          <Row label="الإجمالي قبل الخصم" value={`${totals.subtotal} دينار`} />
          <Row label="إجمالي الخصم" value={`${totals.discount} دينار`} />
          <Row label="الإجمالي بعد الخصم" value={`${totals.total} دينار`} />
          <Row label="النقد الداخل" value={`${totals.paid} دينار`} />
          <Row label="الذمم" value={`${totals.remaining} دينار`} />
        </div>
      )}
    </div>
  );
}

/* =====================
   Small Component
===================== */
function Row({ label, value }: { label: string; value: any }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 6,
      }}
    >
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
