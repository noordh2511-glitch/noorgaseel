import { useState } from 'react';
import { getReportByCashier } from '../services/employeeReportsService';

export default function CashierReportPage() {
  const [name, setName] = useState('');
  const [result, setResult] = useState<any>(null);

  async function load() {
    setResult(await getReportByCashier(name));
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>👤 تقرير الكاشير</h2>

      <input
        placeholder="اسم الكاشير"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button onClick={load}>عرض التقرير</button>

      {result && (
        <div style={{ marginTop: 20 }}>
          <p>عدد الفواتير: {result.totalInvoices}</p>
          <p>إجمالي المبيعات: {result.totalSales} JD</p>
          <p>إجمالي الخصومات: {result.totalDiscount} JD</p>
          <h3>الصافي: {result.net} JD</h3>
        </div>
      )}
    </div>
  );
}
