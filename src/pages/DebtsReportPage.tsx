import { useEffect, useState } from 'react';
import { Invoice, getInvoicesByDateRange } from '../services/invoicesService';

type DebtRow = {
  customerName: string;
  customerPhone: string;
  totalDebt: number;
  invoices: Invoice[];
};

export default function DebtsReportPage() {
  const [rows, setRows] = useState<DebtRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDebts();
  }, []);

  async function loadDebts() {
    setLoading(true);

    const from = new Date();
    from.setFullYear(from.getFullYear() - 1); // سنة للخلف

    const to = new Date();

    const invoices = await getInvoicesByDateRange(from, to);

    const unpaid = invoices.filter(
      (i) => i.paymentStatus !== 'PAID' && (i.remainingAmount ?? 0) > 0
    );

    const map = new Map<string, DebtRow>();

    unpaid.forEach((inv) => {
      const key = inv.customerPhone || 'UNKNOWN';

      if (!map.has(key)) {
        map.set(key, {
          customerName: inv.customerName || 'غير معروف',
          customerPhone: inv.customerPhone || '',
          totalDebt: 0,
          invoices: [],
        });
      }

      const row = map.get(key)!;
      row.totalDebt += inv.remainingAmount ?? 0;
      row.invoices.push(inv);
    });

    setRows(Array.from(map.values()));
    setLoading(false);
  }

  if (loading) return <p style={{ padding: 20 }}>تحميل تقرير الذمم…</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2>📕 تقرير الذمم</h2>

      {rows.length === 0 && <p>لا توجد ذمم حالياً</p>}

      {rows.map((row) => (
        <div
          key={row.customerPhone}
          style={{
            border: '1px solid #ddd',
            borderRadius: 8,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <div style={{ fontWeight: 'bold', fontSize: 16 }}>
            👤 {row.customerName}
          </div>
          <div>📞 {row.customerPhone}</div>
          <div style={{ marginTop: 6, color: 'darkred' }}>
            💰 إجمالي الذمم: {row.totalDebt.toFixed(2)} JD
          </div>

          <table
            style={{
              width: '100%',
              marginTop: 10,
              borderCollapse: 'collapse',
            }}
          >
            <thead>
              <tr>
                <th>رقم الفاتورة</th>
                <th>التاريخ</th>
                <th>الإجمالي</th>
                <th>المدفوع</th>
                <th>المتبقي</th>
                <th>عدد الأيام</th>
              </tr>
            </thead>
            <tbody>
              {row.invoices.map((inv) => {
                const days =
                  Math.floor(
                    (Date.now() - inv.createdAt.toDate().getTime()) /
                      (1000 * 60 * 60 * 24)
                  ) || 0;

                return (
                  <tr key={inv.id}>
                    <td>{inv.invoiceNo}</td>
                    <td>{inv.createdAt.toDate().toLocaleDateString()}</td>
                    <td>{inv.total}</td>
                    <td>{inv.paidAmount ?? 0}</td>
                    <td>{inv.remainingAmount ?? 0}</td>
                    <td>{days} يوم</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
