import { useEffect, useState } from 'react';
import { Invoice, getCollectedInvoices } from '../services/invoicesService';

export default function CollectionsLogPage() {
  const [rows, setRows] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const data = await getCollectedInvoices();
    setRows(
      data.sort(
        (a, b) =>
          b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime()
      )
    );
    setLoading(false);
  }

  if (loading) return <p style={{ padding: 20 }}>تحميل سجل التحصيلات…</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2>💰 سجل التحصيلات</h2>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginTop: 16,
        }}
      >
        <thead>
          <tr>
            <th>التاريخ</th>
            <th>رقم الفاتورة</th>
            <th>العميل</th>
            <th>طريقة الدفع</th>
            <th>المدفوع</th>
            <th>المتبقي</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((inv) => (
            <tr key={inv.id}>
              <td>{inv.createdAt.toDate().toLocaleDateString()}</td>
              <td>{inv.invoiceNo}</td>
              <td>{inv.customerName}</td>
              <td>{inv.paymentMethod}</td>
              <td>{inv.paidAmount ?? inv.total}</td>
              <td>{inv.remainingAmount ?? 0}</td>
              <td>{inv.paymentStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
