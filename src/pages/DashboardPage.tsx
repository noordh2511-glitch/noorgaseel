import { useEffect, useMemo, useState } from 'react';
import { Invoice, getAllInvoices } from '../services/invoicesService';

/* ===============================
   Helpers
================================ */
function isLate(inv: Invoice) {
  if (!inv.deliveryDate || inv.status === 'DELIVERED') return false;
  return inv.deliveryDate.toDate() < new Date();
}

function isToday(inv: Invoice) {
  if (!inv.deliveryDate) return false;
  const d = inv.deliveryDate.toDate();
  const t = new Date();
  return (
    d.getDate() === t.getDate() &&
    d.getMonth() === t.getMonth() &&
    d.getFullYear() === t.getFullYear()
  );
}

export default function DashboardPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllInvoices()
      .then((data) => setInvoices(data))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    let late = 0;
    let today = 0;
    let ontime = 0;
    let delivered = 0;

    invoices.forEach((inv) => {
      if (inv.status === 'DELIVERED') {
        delivered++;
      } else if (isLate(inv)) {
        late++;
      } else if (isToday(inv)) {
        today++;
      } else {
        ontime++;
      }
    });

    return { late, today, ontime, delivered };
  }, [invoices]);

  const topLate = useMemo(
    () => invoices.filter(isLate).slice(0, 5),
    [invoices]
  );

  if (loading) return <div style={{ padding: 24 }}>تحميل البيانات…</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>📊 Dashboard – حالة الطلبات</h2>

      {/* Counters */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatBox title="⏰ متأخرة" value={stats.late} color="#fdecea" />
        <StatBox title="📅 اليوم" value={stats.today} color="#fff8e1" />
        <StatBox title="✅ ضمن الوقت" value={stats.ontime} color="#e8f5e9" />
        <StatBox title="🚚 مسلّمة" value={stats.delivered} color="#e3f2fd" />
      </div>

      {/* Late list */}
      <div>
        <h3>⏰ أهم الفواتير المتأخرة</h3>
        {topLate.length === 0 && <p>لا يوجد فواتير متأخرة 🎉</p>}
        <div style={{ display: 'grid', gap: 10 }}>
          {topLate.map((inv) => (
            <div
              key={inv.id}
              style={{
                background: '#fdecea',
                border: '1px solid #f5c6cb',
                borderRadius: 8,
                padding: 12,
              }}
            >
              <strong>{inv.invoiceNo}</strong>
              <div>{inv.customerName}</div>
              <div>{inv.customerPhone}</div>
              <div>
                تاريخ التسليم: {inv.deliveryDate?.toDate().toLocaleDateString()}
              </div>
              <div>الإجمالي: {inv.total} JD</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ===============================
   Small Component
================================ */
function StatBox({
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
        background: color,
        border: '1px solid #ddd',
        borderRadius: 8,
        padding: 16,
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 14 }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 'bold' }}>{value}</div>
    </div>
  );
}
