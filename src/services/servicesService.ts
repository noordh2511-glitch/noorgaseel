import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

/* ================================
   Types
================================ */

export type ServiceItem = {
  id: string; // اسم الخدمة (غسيل، كوي...)
  name: string; // نفس الاسم (للعرض)
  price: number; // السعر
  category: string; // اسم الـ document (مثلاً: قصب)
};

/* ================================
   Firestore
================================ */

const servicesCol = collection(db, 'services');

/* ================================
   Get All Services (🔥 المهم)
================================ */

export async function getServices(): Promise<ServiceItem[]> {
  const snapshot = await getDocs(servicesCol);

  const services: ServiceItem[] = [];

  snapshot.forEach((docSnap) => {
    const categoryName = docSnap.id; // مثال: "قصب"
    const data = docSnap.data(); // الحقول داخلها

    Object.entries(data).forEach(([serviceName, price]) => {
      if (typeof price === 'number') {
        services.push({
          id: `${categoryName}-${serviceName}`,
          name: serviceName,
          price,
          category: categoryName,
        });
      }
    });
  });

  return services;
}
