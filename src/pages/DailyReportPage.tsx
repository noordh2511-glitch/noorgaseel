import { useState } from 'react';
import { getDailyReport } from '../services/reportsService';
import { Invoice } from '../services/invoicesService';

export default function DailyReportPage() {
  const [date, setDate] = useState('');
  const [data, setData] = useState<Invoice[]>([]);

  const load = async () => {
    if (!date) return;
    const res = await getDailyReport(new Date(date));
    setData(res);
  };

  const total = data.reduce((acc, i) => acc + i.total, 0);
  const paid = data.reduce((acc, i) => acc + i.paid, 0);

  return (
    <div style={{ padding: 30 }}>
      <h2>📅 التقرير اليومي</h2>

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <button onClick={load}>تحميل</button>

      {data.length > 0 && (
        <>
          <h3>عدد الفواتير: {data.length}</h3>
          <h3>الإجمالي: {total} د</h3>
          <h3>المحصّل: {paid} د</h3>

          <table border={1} width="100%" cellPadding={8}>
            <thead>
              <tr>
                <th>فاتورة</th>
                <th>الزبون</th>
                <th>الإجمالي</th>
                <th>المدفوع</th>
              </tr>
            </thead>
            <tbody>
              {data.map((inv) => (
                <tr key={inv.id}>
                  <td>{inv.invoiceNo}</td>
                  <td>{inv.customerName}</td>
                  <td>{inv.total}</td>
                  <td>{inv.paid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
<button
  onClick={() => window.open('/cashbox-print', '_blank')}
  style={{
    padding: '10px 16px',
    background: '#0d9488',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
  }}
>
  🖨️ طباعة التقرير
</button>;
