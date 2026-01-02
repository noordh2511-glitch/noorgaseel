import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
  query,
  where,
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

export default function PaymentPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /* ===== Load Unpaid Invoices ===== */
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

      // 1️⃣ Payment record
      await addDoc(collection(db, 'payments'), {
        invoiceId: selectedInvoice.id,
        customerId: selectedInvoice.customerId,
        amount,
        createdAt: Timestamp.now(),
      });

      // 2️⃣ Ledger entry
      await addDoc(collection(db, 'customer_ledger'), {
        customerId: selectedInvoice.customerId,
        type: 'PAYMENT',
        amount,
        createdAt: Timestamp.now(),
      });

      // 3️⃣ Update invoice
      await updateDoc(doc(db, 'invoices', selectedInvoice.id), {
        paidAmount: newPaid,
        remainingAmount: Math.max(newRemaining, 0),
        paymentStatus: newStatus,
      });

      alert('تم تسجيل الدفعة بنجاح ✅');

      setAmount(0);
      setSelectedInvoice(null);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>جاري التحميل...</p>;

  return (
    <div style={{ maxWidth: 600 }}>
      <h2>💳 تسديد ذمم العملاء</h2>

      <select
        value={selectedInvoice?.id || ''}
        onChange={(e) => {
          const inv = invoices.find((i) => i.id === e.target.value);
          setSelectedInvoice(inv || null);
        }}
        style={{ width: '100%', padding: 10, marginBottom: 12 }}
      >
        <option value="">اختر فاتورة</option>
        {invoices.map((i) => (
          <option key={i.id} value={i.id}>
            {i.customerName} — متبقي {i.remainingAmount} JD
          </option>
        ))}
      </select>

      {selectedInvoice && (
        <>
          <div>الإجمالي: {selectedInvoice.total} JD</div>
          <div>المدفوع: {selectedInvoice.paidAmount} JD</div>
          <div>المتبقي: {selectedInvoice.remainingAmount} JD</div>

          <input
            type="number"
            placeholder="مبلغ الدفعة"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            style={{ width: '100%', padding: 10, marginTop: 12 }}
          />

          <button
            onClick={savePayment}
            disabled={saving}
            style={{
              marginTop: 12,
              width: '100%',
              padding: 14,
              background: '#16a34a',
              color: '#fff',
            }}
          >
            تسجيل الدفعة
          </button>
        </>
      )}
    </div>
  );
}
