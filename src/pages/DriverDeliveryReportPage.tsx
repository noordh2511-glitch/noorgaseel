import { useEffect, useState } from 'react';
import {
  getDriverDeliveryReport,
  DriverDeliveryReport,
} from '../services/deliveryReportService';
import { useAuth } from '../security/AuthContext';

export default function DriverDeliveryReportPage() {
  const { user } = useAuth();
  const [report, setReport] = useState<DriverDeliveryReport | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const r = await getDriverDeliveryReport(user.name);
    setReport(r);
  }

  if (!report) return <p>تحميل...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>🚚 تقرير السائق</h2>

      <p>
        <strong>السائق:</strong> {report.driverName}
      </p>
      <p>
        <strong>المبلغ المحصّل:</strong> {report.totalCollected} د.أ
      </p>

      <table border={1} cellPadding={6} width="100%">
        <thead>
          <tr>
            <th>رقم الفاتورة</th>
            <th>العميل</th>
            <th>المبلغ</th>
          </tr>
        </thead>
        <tbody>
          {report.deliveries.map((d, i) => (
            <tr key={i}>
              <td>{d.invoiceNo}</td>
              <td>{d.customerName}</td>
              <td>{d.amountCollected}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
