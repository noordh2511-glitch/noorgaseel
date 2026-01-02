import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { Invoice } from './invoicesService';

function startOfDay(date: Date) {
  date.setHours(0, 0, 0, 0);
  return Timestamp.fromDate(date);
}

function endOfDay(date: Date) {
  date.setHours(23, 59, 59, 999);
  return Timestamp.fromDate(date);
}

export async function getDailyReport(date: Date) {
  const q = query(
    collection(db, 'invoices'),
    where('createdAt', '>=', startOfDay(date)),
    where('createdAt', '<=', endOfDay(date))
  );

  const snap = await getDocs(q);
  const invoices = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Invoice));

  return invoices;
}

export async function getMonthlyReport(year: number, month: number) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0, 23, 59, 59);

  const q = query(
    collection(db, 'invoices'),
    where('createdAt', '>=', Timestamp.fromDate(start)),
    where('createdAt', '<=', Timestamp.fromDate(end))
  );

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Invoice));
}
