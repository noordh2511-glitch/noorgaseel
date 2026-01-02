import { collection, addDoc, Timestamp, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export type Expense = {
  id?: string;
  title: string;
  amount: number;
  createdAt: Timestamp;
};

const expensesRef = collection(db, 'expenses');

export async function addExpense(title: string, amount: number) {
  await addDoc(expensesRef, {
    title,
    amount,
    createdAt: Timestamp.now(),
  });
}

export async function getExpenses(): Promise<Expense[]> {
  const snap = await getDocs(expensesRef);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Expense, 'id'>),
  }));
}
