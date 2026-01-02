import {
  collection,
  addDoc,
  getDocs,
  Timestamp,
  query,
  orderBy,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { getExpenses } from './expensesService';
import { getInvoices, Invoice } from '../services/invoicesService';

export type Shift = {
  id?: string;
  openedAt: Timestamp;
  closedAt?: Timestamp;
  openingCash: number;
  closingCash?: number;
  expectedCash?: number;
  expensesTotal?: number;
  difference?: number;
};

const shiftsRef = collection(db, 'shifts');

/* ===== فتح وردية ===== */
export async function openShift(openingCash: number) {
  await addDoc(shiftsRef, {
    openedAt: Timestamp.now(),
    openingCash,
  });
}

/* ===== جلب الورديات ===== */
export async function getShifts(): Promise<Shift[]> {
  const q = query(shiftsRef, orderBy('openedAt', 'desc'));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Shift, 'id'>),
  }));
}

/* ===== إغلاق وردية + تقرير ===== */
export async function closeShift(shift: Shift, closingCash: number) {
  // 1️⃣ المصاريف
  const expenses = await getExpenses();
  const expensesTotal = expenses.reduce((s, e) => s + e.amount, 0);

  // 2️⃣ المبيعات النقدية (المدفوع فقط)
  const invoices = await getInvoices();
  const cashSales = invoices.reduce((s, i) => s + i.paidAmount, 0);

  // 3️⃣ الرصيد المتوقع
  const expectedCash = shift.openingCash + cashSales - expensesTotal;

  // 4️⃣ الفرق
  const difference = closingCash - expectedCash;

  // 5️⃣ حفظ تقرير الإغلاق
  await addDoc(collection(db, 'shiftClosures'), {
    shiftId: shift.id,
    openedAt: shift.openedAt,
    closedAt: Timestamp.now(),
    openingCash: shift.openingCash,
    closingCash,
    cashSales,
    expensesTotal,
    expectedCash,
    difference,
  });
}
