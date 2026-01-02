import { useEffect, useMemo, useState } from 'react';
import { Invoice, getAllInvoices } from '../services/invoicesService';

function daysLate(inv: Invoice): number {
  if (!inv.deliveryDate) return 0;
  const delivery = inv.deliveryDate.toDate();
  const today = new Date();
  const diff =
    Math.floor(
      (today.getTime() - delivery.getTime()) / (1000 * 60 * 60 * 24)
    ) || 0;
  return diff > 0 ? diff : 0;
}

export default function DelayReportPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllInvoices()
      .then((data) => setInvoices(data))
      .finally(() => setLoading(false));
  }, []);

  const delayed = useMemo(
    () =>
      invoices.filter(
        (i) => i.deliveryDate && daysLate(i) > 0 && i.status !== 'DELIVERED'
      ),
    [invoices]
  );

  const totalAmount = delayed.reduce((s, i) => s + i.total, 0);

  if (loading) return <div style={{ padding: 20 }}>تحميل التقرير…</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>⏱️ تقرير الفواتير المتأخرة</h2>

      <div style={{ marginBottom: 16 }}>
        <strong>عدد الفواتير:</strong> {delayed.length}
        <br />
        <strong>إجمالي المبالغ:</strong> {totalAmount} JD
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

      {delayed.length === 0 && <div>لا يوجد فواتير متأخرة 🎉</div>}

      {delayed.length > 0 && (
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
              <th>الهاتف</th>
              <th>تاريخ التسليم</th>
              <th>أيام التأخير</th>
              <th>المبلغ</th>
            </tr>
          </thead>
          <tbody>
            {delayed.map((inv, idx) => (
              <tr
                key={inv.id}
                style={{
                  background: daysLate(inv) > 3 ? '#fdecea' : '#fff',
                }}
              >
                <td>{idx + 1}</td>
                <td>{inv.invoiceNo}</td>
                <td>{inv.customerName}</td>
                <td>{inv.customerPhone}</td>
                <td>{inv.deliveryDate?.toDate().toLocaleDateString()}</td>
                <td>{daysLate(inv)}</td>
                <td>{inv.total} JD</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
