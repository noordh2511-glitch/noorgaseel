import { useEffect, useMemo, useState } from 'react';
import { Invoice, getAllInvoices } from '../services/invoicesService';

function calcInvoiceCost(inv: Invoice): number {
  return inv.items.reduce((sum, item: any) => {
    const cost = Number(item.cost || 0);
    return sum + cost * item.qty;
  }, 0);
}

export default function ProfitReportPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllInvoices()
      .then((data) => setInvoices(data))
      .finally(() => setLoading(false));
  }, []);

  const rows = useMemo(() => {
    return invoices.map((inv) => {
      const cost = calcInvoiceCost(inv);
      const revenue = inv.subtotal;
      const profit = revenue - cost;
      return { inv, cost, revenue, profit };
    });
  }, [invoices]);

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => {
        acc.revenue += r.revenue;
        acc.cost += r.cost;
        acc.profit += r.profit;
        return acc;
      },
      { revenue: 0, cost: 0, profit: 0 }
    );
  }, [rows]);

  if (loading) return <div style={{ padding: 20 }}>تحميل التقرير…</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>📊 تقرير الأرباح</h2>

      {/* Summary */}
      <div style={{ marginBottom: 16 }}>
        <strong>إجمالي المبيعات:</strong> {totals.revenue} JD
        <br />
        <strong>إجمالي التكاليف:</strong> {totals.cost} JD
        <br />
        <strong>صافي الربح:</strong>{' '}
        <span
          style={{
            color: totals.profit >= 0 ? 'green' : 'red',
            fontWeight: 'bold',
          }}
        >
          {totals.profit} JD
        </span>
      </div>

      <button
        onClick={() => window.print()}
        style={{
          marginBottom: 16,
          padding: '8px 14px',
          borderRadius: 6,
          border: 'none',
          background: '#1976d2',
          color: '#fff',
          cursor: 'pointer',
        }}
      >
        🖨️ طباعة / PDF
      </button>

      {rows.length === 0 && <div>لا توجد فواتير</div>}

      {rows.length > 0 && (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: 14,
          }}
        >
          <thead>
            <tr style={{ background: '#eee' }}>
              <th>#</th>
              <th>رقم الفاتورة</th>
              <th>العميل</th>
              <th>المبيعات</th>
              <th>التكلفة</th>
              <th>الربح</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr
                key={r.inv.id}
                style={{
                  background: r.profit < 0 ? '#fdecea' : '#fff',
                }}
              >
                <td>{idx + 1}</td>
                <td>{r.inv.invoiceNo}</td>
                <td>{r.inv.customerName}</td>
                <td>{r.revenue} JD</td>
                <td>{r.cost} JD</td>
                <td
                  style={{
                    color: r.profit >= 0 ? 'green' : 'red',
                    fontWeight: 'bold',
                  }}
                >
                  {r.profit} JD
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
