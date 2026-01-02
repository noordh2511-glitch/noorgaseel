import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { Invoice } from './invoicesService';

export async function getInvoicesByCustomer(
  keyword: string
): Promise<Invoice[]> {
  const snap = await getDocs(collection(db, 'invoices'));

  const all = snap.docs.map((d) => d.data() as Invoice);

  return all.filter(
    (i) => i.customerName.includes(keyword) || i.customerPhone.includes(keyword)
  );
}
