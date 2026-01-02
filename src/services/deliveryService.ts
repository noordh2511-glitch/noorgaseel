import { addDoc, collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

/* ===== Types ===== */
export type DeliveryZone = {
  id?: string;
  name: string;
  price: number;
};

export type DeliveryOrder = {
  id?: string;
  invoiceNo: string;
  customerName: string;
  customerPhone: string;
  zone: string;
  price: number;
  driverName: string;
  createdAt: Timestamp;
};

/* ===== Zones ===== */
export async function addZone(zone: DeliveryZone) {
  await addDoc(collection(db, 'delivery_zones'), zone);
}

export async function getZones(): Promise<DeliveryZone[]> {
  const snap = await getDocs(collection(db, 'delivery_zones'));
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as DeliveryZone),
  }));
}

/* ===== Orders ===== */
export async function addDeliveryOrder(order: DeliveryOrder) {
  await addDoc(collection(db, 'deliveries'), {
    ...order,
    createdAt: Timestamp.now(),
  });
}

export async function getDeliveryOrders(): Promise<DeliveryOrder[]> {
  const snap = await getDocs(collection(db, 'deliveries'));
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as DeliveryOrder),
  }));
}
