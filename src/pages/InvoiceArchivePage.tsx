import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getAllInvoices, Invoice } from '../services/invoicesService';
import Receipt80mm from '../components/Receipt80mm';

export default function InvoiceArchivePage() {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  // للطباعة
  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);

  /* ===============================
     Load invoices
  =============================== */
  useEffect(() => {
    getAllInvoices()
      .then((data) => {
        setInvoices(
          data.sort(
            (a, b) =>
              b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime()
          )
        );
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 20 }}>تحميل الأرشيف…</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>🗂️ أرشيف الفواتير</h2>

      {invoices.length === 0 && <p>لا توجد فواتير</p>}

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginTop: 20,
        }}
      >
        <thead>
          <tr>
            <th>رقم الفاتورة</th>
            <th>العميل</th>
            <th>الهاتف</th>
            <th>الإجمالي</th>
            <th>الدفع</th>
            <th>الحالة</th>
            <th>إجراءات</th>
          </tr>
        </thead>

        <tbody>
          {invoices.map((inv) => (
            <tr key={inv.id} style={{ borderBottom: '1px solid #ddd' }}>
              <td>{inv.invoiceNo}</td>
              <td>{inv.customerName}</td>
              <td>{inv.customerPhone}</td>
              <td>{inv.total} JD</td>
              <td>
                {inv.paymentStatus}
                {inv.paymentMethod && ` (${inv.paymentMethod})`}
              </td>
              <td>{inv.status}</td>
              <td>
                <button
                  onClick={() => navigate(`/invoice/${inv.id}`)}
                  style={{ marginRight: 6 }}
                >
                  👁️ عرض
                </button>

                <button onClick={() => setPrintInvoice(inv)}>🖨️ طباعة</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ===== Print Section ===== */}
      {printInvoice && (
        <div style={{ display: 'none' }}>
          <Receipt80mm invoice={printInvoice} />
        </div>
      )}
    </div>
  );
}
