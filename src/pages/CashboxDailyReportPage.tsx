import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type CashMovement = {
  id: string;
  type: 'IN' | 'OUT';
  source: 'POS' | 'MANUAL';
  amount: number;
  note?: string;
  createdAt: Timestamp;
};

export default function CashboxDailyReportPage() {
  const [rows, setRows] = useState<CashMovement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadToday();
  }, []);

  async function loadToday() {
    setLoading(true);

    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'cashbox_movements'),
      where('createdAt', '>=', Timestamp.fromDate(start)),
      where('createdAt', '<=', Timestamp.fromDate(end))
    );

    const snap = await getDocs(q);

    const data: CashMovement[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as any),
    }));

    setRows(data);
    setLoading(false);
  }

  const totalIn = rows
    .filter((r) => r.type === 'IN')
    .reduce((s, r) => s + r.amount, 0);

  const totalOut = rows
    .filter((r) => r.type === 'OUT')
    .reduce((s, r) => s + r.amount, 0);

  const net = totalIn - totalOut;

  if (loading) return <p>جاري تحميل التقرير...</p>;

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>📊 تقرير الصندوق اليومي</h2>

      {/* Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <SummaryCard title="إجمالي الداخل" value={totalIn} color="#16a34a" />
        <SummaryCard title="إجمالي الصرف" value={totalOut} color="#dc2626" />
        <SummaryCard title="صافي الصندوق" value={net} color="#2563eb" />
      </div>

      {/* Table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          background: '#fff',
          borderRadius: 8,
          overflow: 'hidden',
        }}
      >
        <thead style={{ background: '#f1f5f9' }}>
          <tr>
            <th style={th}>الوقت</th>
            <th style={th}>النوع</th>
            <th style={th}>المصدر</th>
            <th style={th}>المبلغ</th>
            <th style={th}>ملاحظة</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={td}>{r.createdAt.toDate().toLocaleTimeString()}</td>
              <td style={td}>{r.type === 'IN' ? 'دخل' : 'صرف'}</td>
              <td style={td}>{r.source === 'POS' ? 'POS' : 'يدوي'}</td>
              <td style={td}>{r.amount} JD</td>
              <td style={td}>{r.note || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ===== Components ===== */

function SummaryCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <div
      style={{
        background: '#fff',
        padding: 20,
        borderRadius: 10,
        boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
      }}
    >
      <div style={{ color: '#555', marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 'bold', color }}>{value} JD</div>
    </div>
  );
}

const th: React.CSSProperties = {
  textAlign: 'right',
  padding: 12,
  fontWeight: 'bold',
};

const td: React.CSSProperties = {
  padding: 12,
  borderBottom: '1px solid #eee',
};
