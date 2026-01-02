import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { Invoice } from '../services/invoicesService';

type Mode = 'DAILY' | 'MONTHLY';

export default function DeliveryReportPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [mode, setMode] = useState<Mode>('DAILY');

  async function load() {
    const snap = await getDocs(collection(db, 'invoices'));
    setInvoices(snap.docs.map((d) => d.data() as Invoice));
  }

  useEffect(() => {
    load();
  }, []);

  const deliveries = invoices.filter((i) => i.delivery?.enabled);

  const totalDeliveries = deliveries.length;

  const totalDeliveryFees = deliveries.reduce(
    (s, i) => s + (i.delivery?.fee || 0),
    0
  );

  const totalCollected = deliveries.reduce((s, i) => s + i.paid, 0);

  const totalRemaining = deliveries.reduce((s, i) => s + i.remaining, 0);

  return (
    <div style={{ padding: 20 }}>
      <h2>📊 تقرير التوصيل</h2>

      <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
        <option value="DAILY">يومي</option>
        <option value="MONTHLY">شهري</option>
      </select>

      <div style={{ marginTop: 20 }}>
        <p>عدد الطلبات: {totalDeliveries}</p>
        <p>إجمالي أجور التوصيل: {totalDeliveryFees} JD</p>
        <p>المحصّل: {totalCollected} JD</p>
        <p>المتبقي غير المحصّل: {totalRemaining} JD</p>
      </div>
    </div>
  );
}
