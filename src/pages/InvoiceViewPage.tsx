import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getInvoiceById, Invoice } from '../services/invoicesService';
import Receipt80mm from '../components/Receipt80mm';

export default function InvoiceViewPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!invoiceId) return;

    getInvoiceById(invoiceId)
      .then((data) => {
        setInvoice(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [invoiceId]);

  if (loading) return <div style={{ padding: 20 }}>تحميل الفاتورة…</div>;
  if (!invoice) return <div style={{ padding: 20 }}>الفاتورة غير موجودة</div>;

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h2>🧾 عرض الفاتورة</h2>

      <div style={{ marginBottom: 20 }}>
        <strong>رقم الفاتورة:</strong> {invoice.invoiceNo}
        <br />
        <strong>العميل:</strong> {invoice.customerName}
        <br />
        <strong>الهاتف:</strong> {invoice.customerPhone}
        <br />
        <strong>الحالة:</strong> {invoice.status}
        <br />
        <strong>الدفع:</strong> {invoice.paymentStatus}
      </div>

      <table
        width="100%"
        border={1}
        cellPadding={8}
        style={{ borderCollapse: 'collapse' }}
      >
        <thead>
          <tr>
            <th>الخدمة</th>
            <th>الكمية</th>
            <th>السعر</th>
            <th>الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, i) => (
            <tr key={i}>
              <td>{item.name}</td>
              <td>{item.qty}</td>
              <td>{item.price} JD</td>
              <td>{item.total} JD</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 16 }}>
        <div>Subtotal: {invoice.subtotal} JD</div>
        {invoice.discountAmount ? (
          <div>خصم: -{invoice.discountAmount} JD</div>
        ) : null}
        <strong>Total: {invoice.total} JD</strong>
        <div>المدفوع: {invoice.paidAmount || 0} JD</div>
        <div>المتبقي: {invoice.remainingAmount || 0} JD</div>
      </div>

      <hr style={{ margin: '24px 0' }} />

      {/* Printable Receipt */}
      <Receipt80mm invoice={invoice} />

      <button
        onClick={() => window.print()}
        style={{ marginTop: 16, padding: '8px 16px' }}
      >
        🖨️ طباعة
      </button>
    </div>
  );
}
