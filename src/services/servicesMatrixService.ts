import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

/* =============================
   TYPES
============================= */

export type ServiceMatrix = {
  id?: string;
  category: string;
  item: string;
  service: string;
  price: number;
  cost: number;
};

/* =============================
   CRUD
============================= */

export async function getAllServices(): Promise<ServiceMatrix[]> {
  const snap = await getDocs(collection(db, 'services_matrix'));
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as ServiceMatrix),
  }));
}

export async function addService(data: ServiceMatrix) {
  await addDoc(collection(db, 'services_matrix'), data);
}

export async function updateService(id: string, data: Partial<ServiceMatrix>) {
  await updateDoc(doc(db, 'services_matrix', id), data);
}

export async function deleteService(id: string) {
  await deleteDoc(doc(db, 'services_matrix', id));
}
