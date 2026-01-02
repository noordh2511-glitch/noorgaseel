import { useState } from 'react';
import { getMonthlyReport } from '../services/reportsService';
import { Invoice } from '../services/invoicesService';

export default function MonthlyReportPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [data, setData] = useState<Invoice[]>([]);

  const load = async () => {
    const res = await getMonthlyReport(year, month);
    setData(res);
  };

  const total = data.reduce((acc, i) => acc + i.total, 0);
  const paid = data.reduce((acc, i) => acc + i.paid, 0);

  return (
    <div style={{ padding: 30 }}>
      <h2>📆 التقرير الشهري</h2>

      <div>
        <input
          type="number"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          placeholder="السنة"
        />
        <input
          type="number"
          value={month}
          min={0}
          max={11}
          onChange={(e) => setMonth(Number(e.target.value))}
          placeholder="الشهر (0-11)"
        />
        <button onClick={load}>تحميل</button>
      </div>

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
