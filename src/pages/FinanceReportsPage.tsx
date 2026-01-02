import { useState } from 'react';
import {
  getInvoicesByDateRange,
  getInvoicesByPaymentMethod,
  Invoice,
  PaymentMethod,
} from '../services/invoicesService';
import Layout from '../components/Layout';

export default function FinanceReportsPage() {
  /* ===============================
     State
  =============================== */
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /* ===============================
     Handlers
  =============================== */
  async function loadByDate() {
    if (!fromDate || !toDate) {
      setError('اختر تاريخ البداية والنهاية');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await getInvoicesByDateRange(
        new Date(fromDate),
        new Date(toDate)
      );
      setInvoices(data);
    } catch {
      setError('خطأ في جلب التقرير');
    }
    setLoading(false);
  }

  async function loadByPaymentMethod() {
    setError('');
    setLoading(true);
    try {
      const data = await getInvoicesByPaymentMethod(paymentMethod);
      setInvoices(data);
    } catch {
      setError('خطأ في جلب التقرير');
    }
    setLoading(false);
  }

  /* ===============================
     Totals
  =============================== */
  const totalInvoices = invoices.reduce((sum, i) => sum + (i.total || 0), 0);

  const totalPaid = invoices.reduce((sum, i) => sum + (i.paidAmount || 0), 0);

  const totalRemaining = invoices.reduce(
    (sum, i) => sum + (i.remainingAmount || 0),
    0
  );

  /* ===============================
     Render
  =============================== */
  return (
    <Layout>
      <h2>📊 التقارير المالية</h2>

      {/* By Date */}
      <div style={{ marginBottom: 16 }}>
        <h4>📅 تقرير حسب التاريخ</h4>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          style={{ marginLeft: 8 }}
        />
        <button onClick={loadByDate} style={{ marginLeft: 8 }}>
          عرض
        </button>
      </div>

      {/* By Payment */}
      <div style={{ marginBottom: 16 }}>
        <h4>💳 تقرير حسب طريقة الدفع</h4>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
        >
          <option value="CASH">كاش</option>
          <option value="VISA">فيزا</option>
          <option value="CLIQ">CliQ</option>
        </select>
        <button onClick={loadByPaymentMethod} style={{ marginLeft: 8 }}>
          عرض
        </button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>تحميل…</p>}

      {/* Summary */}
      {invoices.length > 0 && (
        <div
          style={{
            border: '1px solid #ccc',
            padding: 12,
            marginBottom: 16,
          }}
        >
          <div>🧾 مجموع الفواتير: {totalInvoices} JD</div>
          <div>✅ المقبوض: {totalPaid} JD</div>
          <div style={{ color: 'red' }}>🔴 الذمم: {totalRemaining} JD</div>
        </div>
      )}

      {/* List */}
      {invoices.map((inv) => (
        <div
          key={inv.id}
          style={{
            border: '1px solid #ddd',
            padding: 10,
            marginBottom: 8,
          }}
        >
          <strong>{inv.invoiceNo}</strong> — {inv.total} JD
          <div>
            {inv.paymentMethod} | {inv.paymentStatus}
          </div>
        </div>
      ))}

      {invoices.length === 0 && !loading && <p>لا توجد بيانات</p>}
    </Layout>
  );
}
