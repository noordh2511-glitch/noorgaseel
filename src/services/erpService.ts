import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

/* =========================
   Shift
========================= */

const shiftsCol = collection(db, 'shifts');

export async function openShift(openingCash: number) {
  await addDoc(shiftsCol, {
    openingCash,
    openedAt: serverTimestamp(),
    closedAt: null,
    closingCash: null,
  });
}

export async function closeShift(closingCash: number) {
  const q = query(shiftsCol, where('closedAt', '==', null));
  const snap = await getDocs(q);

  if (snap.empty) return;

  const ref = snap.docs[0].ref;
  await ref.update({
    closingCash,
    closedAt: serverTimestamp(),
  });
}

/* =========================
   Expenses
========================= */

const expensesCol = collection(db, 'expenses');

export async function addExpense(amount: number, note: string) {
  await addDoc(expensesCol, {
    amount,
    note,
    createdAt: serverTimestamp(),
  });
}

export async function getTodayExpenses(): Promise<number> {
  const snap = await getDocs(expensesCol);
  let sum = 0;
  snap.forEach((d) => (sum += d.data().amount));
  return sum;
}
