import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

/* ================= TYPES ================= */

export type Category = {
  id?: string;
  name: string;
};

export type Item = {
  id?: string;
  categoryId: string;
  name: string;
};

export type Service = {
  id?: string;
  itemId: string;
  name: string;
  price: number;
  cost: number;
  isTailoring?: boolean; // ⭐ جديد
};

/* ================= COLLECTIONS ================= */

const CAT = 'categories';
const ITEM = 'items';
const SERVICE = 'services';

/* ================= CATEGORY ================= */

export async function addCategory(name: string) {
  await addDoc(collection(db, CAT), { name });
}

export async function getCategories(): Promise<Category[]> {
  const snap = await getDocs(collection(db, CAT));
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Category),
  }));
}

/* ================= ITEM ================= */

export async function addItem(categoryId: string, name: string) {
  await addDoc(collection(db, ITEM), {
    categoryId,
    name,
  });
}

export async function getItemsByCategory(categoryId: string): Promise<Item[]> {
  const q = query(collection(db, ITEM), where('categoryId', '==', categoryId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Item),
  }));
}

/* ================= SERVICE ================= */

export async function addService(
  itemId: string,
  name: string,
  price: number,
  cost: number,
  isTailoring: boolean
) {
  await addDoc(collection(db, SERVICE), {
    itemId,
    name,
    price,
    cost,
    isTailoring,
  });
}

export async function getServicesByItem(itemId: string): Promise<Service[]> {
  const q = query(collection(db, SERVICE), where('itemId', '==', itemId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Service),
  }));
}

export async function updateServicePrice(id: string, price: number) {
  await updateDoc(doc(db, SERVICE, id), { price });
}
