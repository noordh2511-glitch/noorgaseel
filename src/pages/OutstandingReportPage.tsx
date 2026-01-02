import { useEffect, useMemo, useState } from 'react';
import { Invoice, getAllInvoices } from '../services/invoicesService';

export default function OutstandingReportPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllInvoices()
      .then((data) => setInvoices(data))
      .finally(() => setLoading(false));
  }, []);

  const outstanding = useMemo(
    () =>
      invoices.filter(
        (i) => i.paymentStatus === 'UNPAID' || i.paymentStatus === 'PARTIAL'
      ),
    [invoices]
  );

  const totalOutstanding = outstanding.reduce(
    (sum, i) => sum + (i.remainingAmount || 0),
    0
  );

  if (loading) return <div style={{ padding: 20 }}>تحميل التقرير…</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>💳 تقرير الذمم</h2>

      <div style={{ marginBottom: 16 }}>
        <strong>عدد الفواتير:</strong> {outstanding.length}
        <br />
        <strong>إجمالي الذمم:</strong> {totalOutstanding} JD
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

      {outstanding.length === 0 && <div>لا توجد ذمم 🎉</div>}

      {outstanding.length > 0 && (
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
              <th>الحالة</th>
              <th>الإجمالي</th>
              <th>المدفوع</th>
              <th>المتبقي</th>
            </tr>
          </thead>
          <tbody>
            {outstanding.map((inv, idx) => (
              <tr
                key={inv.id}
                style={{
                  background:
                    inv.paymentStatus === 'UNPAID' ? '#fdecea' : '#fff8e1',
                }}
              >
                <td>{idx + 1}</td>
                <td>{inv.invoiceNo}</td>
                <td>{inv.customerName}</td>
                <td>{inv.customerPhone}</td>
                <td>
                  {inv.paymentStatus === 'UNPAID'
                    ? 'غير مدفوعة'
                    : 'مدفوعة جزئيًا'}
                </td>
                <td>{inv.total} JD</td>
                <td>{inv.paidAmount || 0} JD</td>
                <td>{inv.remainingAmount || 0} JD</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
