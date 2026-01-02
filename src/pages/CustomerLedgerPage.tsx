import { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type Invoice = {
  id: string;
  customerId: string;
  customerName: string;
  total: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: 'UNPAID' | 'PARTIAL' | 'PAID';
};

export default function CustomerLedgerPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /* ===== Load unpaid invoices ===== */
  useEffect(() => {
    async function load() {
      const q = query(
        collection(db, 'invoices'),
        where('paymentStatus', '!=', 'PAID')
      );

      const snap = await getDocs(q);

      const data: Invoice[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));

      setInvoices(data);
      setLoading(false);
    }

    load();
  }, []);

  /* ===== Save Payment ===== */
  async function savePayment() {
    if (!selectedInvoice) return;
    if (amount <= 0) return alert('أدخل مبلغ صحيح');
    if (amount > selectedInvoice.remainingAmount)
      return alert('المبلغ أكبر من المتبقي');

    try {
      setSaving(true);

      const newPaid = selectedInvoice.paidAmount + amount;
      const newRemaining = selectedInvoice.total - newPaid;
      const newStatus = newRemaining <= 0 ? 'PAID' : 'PARTIAL';

      // Payment record
      await addDoc(collection(db, 'payments'), {
        invoiceId: selectedInvoice.id,
        customerId: selectedInvoice.customerId,
        amount,
        createdAt: Timestamp.now(),
      });

      // Ledger entry
      await addDoc(collection(db, 'customer_ledger'), {
        customerId: selectedInvoice.customerId,
        type: 'PAYMENT',
        amount,
        createdAt: Timestamp.now(),
      });

      // Update invoice
      await updateDoc(doc(db, 'invoices', selectedInvoice.id), {
        paidAmount: newPaid,
        remainingAmount: Math.max(newRemaining, 0),
        paymentStatus: newStatus,
      });

      alert('تم تسديد الدفعة بنجاح ✅');

      setSelectedInvoice(null);
      setAmount(0);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>جاري التحميل...</p>;

  return (
    <div>
      <h2>📒 كشف حساب العملاء</h2>

      {invoices.map((inv) => (
        <div
          key={inv.id}
          style={{
            background: '#fff',
            padding: 16,
            borderRadius: 8,
            marginBottom: 12,
            boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
          }}
        >
          <strong>{inv.customerName}</strong>
          <div>الإجمالي: {inv.total} JD</div>
          <div>المدفوع: {inv.paidAmount} JD</div>
          <div>المتبقي: {inv.remainingAmount} JD</div>

          {inv.paymentStatus !== 'PAID' && (
            <button
              style={{
                marginTop: 8,
                padding: '6px 12px',
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
              }}
              onClick={() => setSelectedInvoice(inv)}
            >
              تسديد
            </button>
          )}
        </div>
      ))}

      {/* ===== Payment Section ===== */}
      {selectedInvoice && (
        <div
          style={{
            marginTop: 24,
            padding: 20,
            background: '#f9fafb',
            borderRadius: 10,
            border: '1px solid #ddd',
          }}
        >
          <h3>💳 تسديد فاتورة</h3>
          <p>
            العميل: <strong>{selectedInvoice.customerName}</strong>
          </p>
          <p>المتبقي: {selectedInvoice.remainingAmount} JD</p>

          <input
            type="number"
            placeholder="مبلغ الدفعة"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            style={{ width: '100%', padding: 10, marginBottom: 12 }}
          />

          <button
            onClick={savePayment}
            disabled={saving}
            style={{
              width: '100%',
              padding: 12,
              background: '#16a34a',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
            }}
          >
            تأكيد الدفع
          </button>
        </div>
      )}
    </div>
  );
}
