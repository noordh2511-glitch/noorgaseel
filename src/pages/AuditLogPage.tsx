import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type Log = {
  id: string;
  action: string;
  details: string;
  invoiceNo?: string;
  createdAt: any;
};

export default function AuditLogPage() {
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    setLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Log)));
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>🛡️ سجل المراقبة</h2>

      {logs.length === 0 ? (
        <p>لا يوجد سجلات</p>
      ) : (
        <ul>
          {logs.map((l) => (
            <li key={l.id} style={{ marginBottom: 8 }}>
              <strong>{l.action}</strong> — {l.details}
              {l.invoiceNo && <span> (فاتورة: {l.invoiceNo})</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
