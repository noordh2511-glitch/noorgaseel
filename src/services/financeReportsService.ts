import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { Invoice } from './invoicesService';

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export async function getDailyReport(date: Date) {
  const snap = await getDocs(collection(db, 'invoices'));
  const invoices = snap.docs.map((d) => d.data() as Invoice);

  const filtered = invoices.filter((i) =>
    i.createdAt ? isSameDay(i.createdAt.toDate(), date) : false
  );

  return summarize(filtered);
}

export async function getMonthlyReport(date: Date) {
  const snap = await getDocs(collection(db, 'invoices'));
  const invoices = snap.docs.map((d) => d.data() as Invoice);

  const filtered = invoices.filter((i) =>
    i.createdAt ? isSameMonth(i.createdAt.toDate(), date) : false
  );

  return summarize(filtered);
}

function summarize(invoices: Invoice[]) {
  const totalInvoices = invoices.length;

  const totalPaid = invoices.reduce((s, i) => s + i.paid, 0);

  const totalDiscount = invoices.reduce((s, i) => s + i.discountAmount, 0);

  return {
    totalInvoices,
    totalPaid,
    totalDiscount,
    netRevenue: totalPaid - totalDiscount,
  };
}
