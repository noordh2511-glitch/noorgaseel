import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export type POSItem = {
  name: string;
  price: number;
};

export type POSInvoice = {
  invoiceNo: string;
  customer: string;
  items: POSItem[];
  subtotal: number;
  discount: number;
  total: number;
  urgent: boolean;
  status: 'new';
};

export async function savePOSInvoice(invoice: POSInvoice) {
  await addDoc(collection(db, 'invoices'), {
    ...invoice,
    createdAt: serverTimestamp(),
  });
}
