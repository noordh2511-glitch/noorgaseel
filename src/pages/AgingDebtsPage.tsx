import { useEffect, useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
import * as XLSX from 'xlsx';
import {
  Invoice,
  getInvoicesByDateRange,
  markInvoiceAsPaid,
  updatePartialPayment,
} from '../services/invoicesService';

type AgingBucket = {
  label: string;
  from: number;
  to: number | null;
  invoices: Invoice[];
};

export default function AgingDebtsPage() {
  const [buckets, setBuckets] = useState<AgingBucket[]>([]);
  const [loading, setLoading] = useState(true);

  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);
  const [paidAmount, setPaidAmount] = useState(0);
  const [method, setMethod] = useState<'CASH' | 'VISA' | 'CLIQ'>('CASH');

  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadAging();
  }, []);

  async function loadAging() {
    setLoading(true);

    const from = new Date();
    from.setFullYear(from.getFullYear() - 1);
    const to = new Date();

    const invoices = await getInvoicesByDateRange(from, to);

    const unpaid = invoices.filter(
      (i) => i.paymentStatus !== 'PAID' && (i.remainingAmount ?? 0) > 0
    );

    const today = Date.now();

    const data: AgingBucket[] = [
      { label: '0 - 30 يوم', from: 0, to: 30, invoices: [] },
      { label: '31 - 60 يوم', from: 31, to: 60, invoices: [] },
      { label: 'أكثر من 60 يوم', from: 61, to: null, invoices: [] },
    ];

    unpaid.forEach((inv) => {
      const days =
        Math.floor(
          (today - inv.createdAt.toDate().getTime()) / (1000 * 60 * 60 * 24)
        ) || 0;

      const bucket = data.find((b) =>
        b.to === null ? days >= b.from : days >= b.from && days <= b.to
      );

      bucket?.invoices.push(inv);
    });

    setBuckets(data);
    setLoading(false);
  }

  async function handleCollect() {
    if (!payingInvoice) return;

    const remaining = payingInvoice.remainingAmount ?? 0;

    if (paidAmount <= 0 || paidAmount > remaining) {
      alert('مبلغ غير صالح');
      return;
    }

    if (paidAmount === remaining) {
      await markInvoiceAsPaid(payingInvoice.id!, method);
    } else {
      await updatePartialPayment(
        payingInvoice.id!,
        (payingInvoice.paidAmount ?? 0) + paidAmount,
        remaining - paidAmount,
        method
      );
    }

    setPayingInvoice(null);
    setPaidAmount(0);
    await loadAging();
  }

  /* ===============================
     Export PDF
  =============================== */
  function exportPDF() {
    if (!printRef.current) return;

    html2pdf()
      .set({
        margin: 10,
        filename: `Aging-Debts-${new Date().toISOString().slice(0, 10)}.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(printRef.current)
      .save();
  }

  /* ===============================
     Export Excel
  =============================== */
  function exportExcel() {
    const rows: any[] = [];

    buckets.forEach((bucket) => {
      bucket.invoices.forEach((inv) => {
        rows.push({
          الفئة: bucket.label,
          'رقم الفاتورة': inv.invoiceNo,
          'اسم العميل': inv.customerName || '',
          'هاتف العميل': inv.customerPhone || '',
          'تاريخ الفاتورة': inv.createdAt.toDate().toLocaleDateString(),
          الحالة: inv.paymentStatus,
          'طريقة الدفع': inv.paymentMethod || '',
          'المتبقي (JD)': inv.remainingAmount ?? 0,
        });
      });
    });

    const totalRemaining = rows.reduce(
      (s, r) => s + (Number(r['المتبقي (JD)']) || 0),
      0
    );

    rows.push({});
    rows.push({
      'اسم العميل': 'إجمالي الذمم',
      'المتبقي (JD)': totalRemaining,
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Aging Debts');

    XLSX.writeFile(
      workbook,
      `Aging-Debts-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  if (loading) return <p style={{ padding: 20 }}>تحميل…</p>;

  const totalRemaining = buckets.reduce(
    (sum, b) =>
      sum + b.invoices.reduce((s, i) => s + (i.remainingAmount ?? 0), 0),
    0
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <h2 style={{ flex: 1 }}>📊 تقرير أعمار الذمم</h2>
        <button onClick={exportPDF}>📄 PDF</button>
        <button onClick={exportExcel}>📊 Excel</button>
      </div>

      {/* ===== Printable Area ===== */}
      <div ref={printRef}>
        <h3>بيت الغسيل والكوي</h3>
        <p>تاريخ التقرير: {new Date().toLocaleDateString()}</p>
        <p>
          <strong>إجمالي الذمم: {totalRemaining} JD</strong>
        </p>

        {buckets.map((bucket) => (
          <div
            key={bucket.label}
            style={{
              border: '1px solid #ccc',
              borderRadius: 6,
              padding: 12,
              marginTop: 16,
            }}
          >
            <h4>{bucket.label}</h4>

            {bucket.invoices.length === 0 && <p>لا يوجد</p>}

            {bucket.invoices.map((inv) => (
              <div
                key={inv.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '1px dotted #ddd',
                  padding: '4px 0',
                }}
              >
                <span>
                  {inv.customerName} — {inv.invoiceNo}
                </span>
                <span>{inv.remainingAmount} JD</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* ===== Collect Modal ===== */}
      {payingInvoice && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: 20,
              borderRadius: 8,
              width: 300,
            }}
          >
            <h3>تحصيل دفعة</h3>

            <div>
              المبلغ:
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
              />
            </div>

            <div>
              الطريقة:
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as any)}
              >
                <option value="CASH">كاش</option>
                <option value="VISA">فيزا</option>
                <option value="CLIQ">CliQ</option>
              </select>
            </div>

            <div style={{ marginTop: 10 }}>
              <button onClick={handleCollect}>تأكيد</button>
              <button
                onClick={() => setPayingInvoice(null)}
                style={{ marginLeft: 8 }}
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
