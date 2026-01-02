import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type Closure = {
  id: string;
  date: string;
  salesTotal: number;
  expensesTotal: number;
  netTotal: number;
  closedAt: any;
};

export default function CashboxClosuresPage() {
  const [rows, setRows] = useState<Closure[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const snap = await getDocs(
        query(collection(db, 'cashbox_closures'), orderBy('closedAt', 'desc'))
      );

      const data: Closure[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));

      setRows(data);
      setLoading(false);
    }

    load();
  }, []);

  if (loading) return <p>جاري التحميل...</p>;

  if (rows.length === 0) {
    return <p>لا يوجد أيام مغلقة بعد</p>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>📘 سجل إقفالات الصندوق</h2>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          background: '#fff',
          borderRadius: 8,
          overflow: 'hidden',
          boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
        }}
      >
        <thead style={{ background: '#1e293b', color: '#fff' }}>
          <tr>
            <th style={th}>التاريخ</th>
            <th style={th}>المبيعات</th>
            <th style={th}>المصاريف</th>
            <th style={th}>الصافي</th>
            <th style={th}>وقت الإقفال</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={td}>{r.date}</td>
              <td style={td}>{r.salesTotal} JD</td>
              <td style={td}>{r.expensesTotal} JD</td>
              <td
                style={{
                  ...td,
                  color: r.netTotal >= 0 ? 'green' : 'red',
                  fontWeight: 600,
                }}
              >
                {r.netTotal} JD
              </td>
              <td style={td}>
                {r.closedAt?.toDate
                  ? r.closedAt.toDate().toLocaleString()
                  : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const th: React.CSSProperties = {
  padding: 12,
  textAlign: 'left',
};

const td: React.CSSProperties = {
  padding: 12,
  borderBottom: '1px solid #eee',
};
