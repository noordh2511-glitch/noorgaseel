import { useEffect, useState } from 'react';
import {
  getInvoicesByStatus,
  updateInvoiceStatus,
  Invoice,
} from '../services/invoicesService';

export default function DeliveryManifestPage() {
  const [ready, setReady] = useState<Invoice[]>([]);

  const load = async () => {
    setReady(await getInvoicesByStatus('ready'));
  };

  useEffect(() => {
    load();
  }, []);

  const deliver = async (invoiceNo: string) => {
    await updateInvoiceStatus(invoiceNo, 'delivered');
    load();
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>🚚 التوصيل</h2>

      <table width="100%" border={1} cellPadding={6}>
        <thead>
          <tr>
            <th>فاتورة</th>
            <th>عميل</th>
            <th>إجمالي</th>
            <th>إجراء</th>
          </tr>
        </thead>
        <tbody>
          {ready.map((i) => (
            <tr key={i.invoiceNo}>
              <td>{i.invoiceNo}</td>
              <td>{i.customerName}</td>
              <td>{i.total.toFixed(2)}</td>
              <td>
                <button onClick={() => deliver(i.invoiceNo)}>
                  ✔️ تم التسليم
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
