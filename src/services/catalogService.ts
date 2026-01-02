import { db } from '../firebase/firebaseConfig';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
} from 'firebase/firestore';

export type Service = {
  id?: string;
  name: string;
  price: number;
  unit: 'piece' | 'kg';
  isTailoring?: boolean;
  allowOpenPrice?: boolean;
};

export type Item = {
  id?: string;
  name: string;
  services: Service[];
};

export type Category = {
  id?: string;
  name: string;
  items: Item[];
};

const ref = collection(db, 'catalog');

/* =========================
   READ
========================= */
export async function getCatalog(): Promise<Category[]> {
  const snap = await getDocs(ref);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Category),
  }));
}

/* =========================
   CREATE CATEGORY
========================= */
export async function addCategory(name: string) {
  return addDoc(ref, { name, items: [] });
}

/* =========================
   UPDATE CATEGORY
========================= */
export async function updateCategory(cat: Category) {
  if (!cat.id) return;
  const { id, ...data } = cat;
  return updateDoc(doc(db, 'catalog', id), data);
}
