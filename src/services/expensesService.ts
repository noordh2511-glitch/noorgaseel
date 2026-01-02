import { addDoc, collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export interface Expense {
  id?: string;
  title: string;
  amount: number;
  createdAt?: any;
}

export async function addExpense(title: string, amount: number) {
  await addDoc(collection(db, 'expenses'), {
    title,
    amount,
    createdAt: Timestamp.now(),
  });
}

export async function getAllExpenses(): Promise<Expense[]> {
  const snap = await getDocs(collection(db, 'expenses'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Expense));
}
