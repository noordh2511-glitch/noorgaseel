import { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getInvoicesByDateRange, Invoice } from '../services/invoicesService';

type Bucket = {
  name: string;
  value: number;
};

const COLORS = ['#4ade80', '#facc15', '#f87171'];

export default function AgingDashboardPage() {
  const [data, setData] = useState<Bucket[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    const from = new Date();
    from.setFullYear(from.getFullYear() - 1);
    const to = new Date();

    const invoices: Invoice[] = await getInvoicesByDateRange(from, to);

    const unpaid = invoices.filter(
      (i) => i.paymentStatus !== 'PAID' && (i.remainingAmount ?? 0) > 0
    );

    const today = Date.now();

    let b1 = 0; // 0-30
    let b2 = 0; // 31-60
    let b3 = 0; // 60+

    unpaid.forEach((inv) => {
      const days =
        Math.floor(
          (today - inv.createdAt.toDate().getTime()) / (1000 * 60 * 60 * 24)
        ) || 0;

      const rem = inv.remainingAmount ?? 0;

      if (days <= 30) b1 += rem;
      else if (days <= 60) b2 += rem;
      else b3 += rem;
    });

    setData([
      { name: '0 - 30 يوم', value: b1 },
      { name: '31 - 60 يوم', value: b2 },
      { name: '+60 يوم', value: b3 },
    ]);

    setTotal(b1 + b2 + b3);
    setLoading(false);
  }

  if (loading) return <p style={{ padding: 20 }}>تحميل البيانات…</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2>📊 لوحة تحكم الذمم</h2>

      <div
        style={{
          marginTop: 10,
          padding: 16,
          background: '#f8fafc',
          borderRadius: 8,
          fontSize: 18,
        }}
      >
        إجمالي الذمم: <strong>{total} JD</strong>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          marginTop: 20,
        }}
      >
        {/* Pie */}
        <div style={{ height: 300 }}>
          <h4>توزيع الذمم</h4>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar */}
        <div style={{ height: 300 }}>
          <h4>مقارنة الذمم</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#60a5fa" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
