import { useEffect, useState } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type LedgerEntry = {
  id: string;
  type: 'INVOICE' | 'PAYMENT' | 'VOID';
  debit: number;
  credit: number;
  balance: number;
  invoiceId?: string;
  createdAt: any;
};

type Customer = {
  id: string;
  name: string;
  phone: string;
};

export default function CustomerStatementPage() {
  /* =====================
     State
  ===================== */
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(false);

  /* =====================
     Load Customers
  ===================== */
  useEffect(() => {
    async function loadCustomers() {
      const snap = await getDocs(collection(db, 'customers'));
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      setCustomers(data);
    }
    loadCustomers();
  }, []);

  /* =====================
     Load Ledger
  ===================== */
  async function loadLedger(cid: string) {
    setLoading(true);
    setLedger([]);

    const q = query(
      collection(db, 'customer_ledger'),
      where('customerId', '==', cid),
      orderBy('createdAt', 'asc')
    );

    const snap = await getDocs(q);
    const data = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as any),
    }));

    setLedger(data);
    setLoading(false);
  }

  /* =====================
     Helpers
  ===================== */
  function label(type: string) {
    if (type === 'INVOICE') return 'فاتورة';
    if (type === 'PAYMENT') return 'دفعة';
    if (type === 'VOID') return 'إلغاء فاتورة';
    return type;
  }

  /* =====================
     UI
  ===================== */
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 20 }}>
      <h2>كشف حساب عميل</h2>

      {/* Select Customer */}
      <select
        value={customerId}
        onChange={(e) => {
          setCustomerId(e.target.value);
          loadLedger(e.target.value);
        }}
        style={{ width: '100%', padding: 10, marginBottom: 16 }}
      >
        <option value="">اختر عميل</option>
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} — {c.phone}
          </option>
        ))}
      </select>

      {loading && <p>جاري التحميل...</p>}

      {/* Ledger Table */}
      {ledger.length > 0 && (
        <table
          width="100%"
          border={1}
          cellPadding={8}
          style={{ borderCollapse: 'collapse' }}
        >
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th>التاريخ</th>
              <th>البيان</th>
              <th>مدين</th>
              <th>دائن</th>
              <th>الرصيد</th>
            </tr>
          </thead>
          <tbody>
            {ledger.map((l) => (
              <tr key={l.id}>
                <td>
                  {l.createdAt?.toDate
                    ? l.createdAt.toDate().toLocaleDateString()
                    : '-'}
                </td>
                <td>{label(l.type)}</td>
                <td style={{ color: '#dc2626' }}>
                  {l.debit > 0 ? l.debit : '-'}
                </td>
                <td style={{ color: '#059669' }}>
                  {l.credit > 0 ? l.credit : '-'}
                </td>
                <td>
                  <strong>{l.balance}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && customerId && ledger.length === 0 && (
        <p>لا توجد حركات لهذا العميل</p>
      )}
    </div>
  );
}
