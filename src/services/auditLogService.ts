import { db } from '../firebase/firebaseConfig';
import {
  collection,
  addDoc,
  getDocs,
  orderBy,
  query,
} from 'firebase/firestore';

export type AuditLog = {
  action: string;
  details: string;
  by: string;
  at: Date;
};

const ref = collection(db, 'audit_logs');

export async function logAudit(action: string, details: string, by: string) {
  return addDoc(ref, {
    action,
    details,
    by,
    at: new Date(),
  });
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  const q = query(ref, orderBy('at', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as AuditLog);
}
