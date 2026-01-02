import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export default function DailyCashClosingPage() {
  /* =====================
     State
  ===================== */
  const [invoiceCash, setInvoiceCash] = useState(0);
  const [paymentCash, setPaymentCash] = useState(0);
  const [totalCash, setTotalCash] = useState(0);
  const [loading, setLoading] = useState(false);
  const [closed, setClosed] = useState(false);

  /* =====================
     Helpers
  ===================== */
  function startOfDay() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return Timestamp.fromDate(d);
  }

  function endOfDay() {
    const d = new Date();
    d.setHours(23, 59, 59, 999);
    return Timestamp.fromDate(d);
  }

  /* =====================
     Load Cash Data
  ===================== */
  async function loadCash() {
    setLoading(true);

    try {
      let invoiceTotal = 0;
      let paymentTotal = 0;

      /* ----- invoices ----- */
      const invQ = query(
        collection(db, 'invoices'),
        where('createdAt', '>=', startOfDay()),
        where('createdAt', '<=', endOfDay()),
        where('status', '!=', 'VOID')
      );

      const invSnap = await getDocs(invQ);
      invSnap.docs.forEach((d) => {
        invoiceTotal += Number(d.data().paidAmount) || 0;
      });

      /* ----- payments ----- */
      const payQ = query(
        collection(db, 'customer_ledger'),
        where('type', '==', 'PAYMENT'),
        where('createdAt', '>=', startOfDay()),
        where('createdAt', '<=', endOfDay())
      );

      const paySnap = await getDocs(payQ);
      paySnap.docs.forEach((d) => {
        paymentTotal += Number(d.data().credit) || 0;
      });

      setInvoiceCash(invoiceTotal);
      setPaymentCash(paymentTotal);
      setTotalCash(invoiceTotal + paymentTotal);
    } catch (err) {
      console.error(err);
      alert('خطأ أثناء تحميل البيانات');
    } finally {
      setLoading(false);
    }
  }

  /* =====================
     Close Day
  ===================== */
  async function closeDay() {
    if (closed) return;

    const confirmClose = confirm('هل أنت متأكد من إقفال اليوم؟');
    if (!confirmClose) return;

    try {
      await addDoc(collection(db, 'daily_closing'), {
        date: Timestamp.now(),
        invoiceCash,
        paymentCash,
        totalCash,
        createdAt: Timestamp.now(),
      });

      setClosed(true);
      alert('تم إقفال اليوم بنجاح ✅');
    } catch (err) {
      console.error(err);
      alert('خطأ أثناء الإقفال');
    }
  }

  /* =====================
     Init
  ===================== */
  useEffect(() => {
    loadCash();
  }, []);

  /* =====================
     UI
  ===================== */
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h2>إقفال يوم الصندوق</h2>

      <div
        style={{
          padding: 16,
          background: '#f8fafc',
          border: '1px solid #e5e7eb',
          borderRadius: 6,
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>نقد الفواتير:</span>
          <strong>{invoiceCash} دينار</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>دفعات على الحساب:</span>
          <strong>{paymentCash} دينار</strong>
        </div>

        <hr style={{ margin: '12px 0' }} />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          <span>الإجمالي النقدي:</span>
          <span>{totalCash} دينار</span>
        </div>
      </div>

      <button
        onClick={closeDay}
        disabled={closed || loading}
        style={{
          width: '100%',
          padding: 14,
          background: closed ? '#9ca3af' : '#2563eb',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          fontSize: 16,
          cursor: closed ? 'not-allowed' : 'pointer',
        }}
      >
        {closed ? 'تم إقفال اليوم' : 'إقفال اليوم'}
      </button>
    </div>
  );
}
