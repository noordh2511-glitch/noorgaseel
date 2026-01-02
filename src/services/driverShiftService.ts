import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export type DriverShift = {
  driverName: string;
  openedAt: any;
  closedAt?: any;
  totalCollected: number;
  totalDeliveryFees: number;
  ordersCount: number;
};

export async function openDriverShift(driverName: string) {
  await addDoc(collection(db, 'driverShifts'), {
    driverName,
    openedAt: Timestamp.now(),
    totalCollected: 0,
    totalDeliveryFees: 0,
    ordersCount: 0,
  });
}

export async function closeDriverShift(driverName: string) {
  const q = query(
    collection(db, 'invoices'),
    where('status', '==', 'DELIVERED')
  );

  const snap = await getDocs(q);

  let totalCollected = 0;
  let totalDeliveryFees = 0;
  let ordersCount = 0;

  snap.forEach((doc) => {
    const i: any = doc.data();
    if (i.delivery?.enabled) {
      ordersCount++;
      totalCollected += i.paid || 0;
      totalDeliveryFees += i.delivery.fee || 0;
    }
  });

  await addDoc(collection(db, 'driverShiftReports'), {
    driverName,
    closedAt: Timestamp.now(),
    totalCollected,
    totalDeliveryFees,
    ordersCount,
  });
}
