import {
  addDoc,
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

/* ============================
   Types
============================ */

export type PaymentMethod = 'CASH' | 'VISA' | 'CLIQ';
export type PaymentStatus = 'PAID' | 'PARTIAL' | 'UNPAID';
export type InvoiceStatus =
  | 'NEW'
  | 'WASHING'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface InvoiceItem {
  serviceId: string;
  name: string;
  qty: number;
  unit: 'PIECE' | 'KG';
  price: number;
  total: number;
}

export interface Invoice {
  id?: string;
  invoiceNo: string;
  customerName?: string;
  customerPhone?: string;
  items: InvoiceItem[];
  subtotal: number;
  discountType?: 'AMOUNT' | 'PERCENT';
  discountValue?: number;
  discountAmount?: number;
  total: number;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAmount?: number;
  remainingAmount?: number;
  status: InvoiceStatus;
  urgent?: boolean;
  createdAt: Timestamp;
  deliveryDate?: Timestamp;
}

/* ============================
   Firestore ref
============================ */

const invoicesCol = collection(db, 'Invoices');

/* ============================
   Core Functions
============================ */

export async function saveInvoice(
  invoice: Omit<Invoice, 'id'>
): Promise<string> {
  const ref = await addDoc(invoicesCol, invoice);
  return ref.id;
}

export async function getAllInvoices(): Promise<Invoice[]> {
  const snap = await getDocs(invoicesCol);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Invoice),
  }));
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  const snap = await getDoc(doc(db, 'Invoices', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Invoice) };
}

export async function getInvoiceByInvoiceNo(
  invoiceNo: string
): Promise<Invoice | null> {
  const q = query(invoicesCol, where('invoiceNo', '==', invoiceNo));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...(d.data() as Invoice) };
}

/* ============================
   Workflow Functions
============================ */

export async function getInvoicesByStatus(
  status: InvoiceStatus
): Promise<Invoice[]> {
  const q = query(invoicesCol, where('status', '==', status));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Invoice),
  }));
}

export async function updateInvoiceStatus(
  invoiceId: string,
  status: InvoiceStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'Invoices', invoiceId), {
      status,
      ...(status === 'DELIVERED' && { deliveredAt: Timestamp.now() }),
      ...(status === 'READY' && { readyAt: Timestamp.now() }),
    });
  } catch (error) {
    console.error('Error updating invoice status:', error);
    throw error;
  }
}

/* ============================
   Payment Functions
============================ */

export async function markInvoiceAsPaid(
  invoiceId: string,
  method: PaymentMethod
): Promise<void> {
  try {
    const invoiceRef = doc(db, 'Invoices', invoiceId);
    const invoiceSnap = await getDoc(invoiceRef);

    if (!invoiceSnap.exists()) {
      throw new Error('Invoice not found');
    }

    const invoiceData = invoiceSnap.data() as Invoice;

    await updateDoc(invoiceRef, {
      paymentMethod: method,
      paymentStatus: 'PAID',
      paidAmount: invoiceData.total,
      remainingAmount: 0,
    });
  } catch (error) {
    console.error('Error marking invoice as paid:', error);
    throw error;
  }
}

export async function updatePartialPayment(
  invoiceId: string,
  paidAmount: number,
  remainingAmount: number,
  method: PaymentMethod
): Promise<void> {
  try {
    await updateDoc(doc(db, 'Invoices', invoiceId), {
      paymentMethod: method,
      paymentStatus: remainingAmount === 0 ? 'PAID' : 'PARTIAL',
      paidAmount,
      remainingAmount,
    });
  } catch (error) {
    console.error('Error updating partial payment:', error);
    throw error;
  }
}

/* ============================
   Delivery Functions
============================ */

export async function deliverInvoiceWithPayment(
  invoiceId: string,
  paymentData: {
    paymentMethod: PaymentMethod;
    paidAmount: number;
    remainingAmount: number;
    paymentStatus: PaymentStatus;
  }
): Promise<void> {
  try {
    const invoiceRef = doc(db, 'Invoices', invoiceId);

    await updateDoc(invoiceRef, {
      status: 'DELIVERED',
      paymentMethod: paymentData.paymentMethod,
      paidAmount: paymentData.paidAmount,
      remainingAmount: paymentData.remainingAmount,
      paymentStatus: paymentData.paymentStatus,
      deliveredAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error delivering invoice:', error);
    throw error;
  }
}

export async function collectCashOnDelivery(invoiceId: string): Promise<void> {
  try {
    const invoiceRef = doc(db, 'Invoices', invoiceId);
    const invoiceSnap = await getDoc(invoiceRef);

    if (!invoiceSnap.exists()) {
      throw new Error('Invoice not found');
    }

    const invoiceData = invoiceSnap.data() as Invoice;

    await updateDoc(invoiceRef, {
      status: 'DELIVERED',
      paymentMethod: 'CASH',
      paymentStatus: 'PAID',
      paidAmount: invoiceData.total,
      remainingAmount: 0,
      deliveredAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error collecting cash on delivery:', error);
    throw error;
  }
}

/* ============================
   Collections / Payments Log
============================ */

export async function getCollectedInvoices(): Promise<Invoice[]> {
  try {
    const q = query(
      invoicesCol,
      where('paymentStatus', 'in', ['PAID', 'PARTIAL'])
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Invoice),
    }));
  } catch (error) {
    console.error('Error getting collected invoices:', error);
    throw error;
  }
}

/* ============================
   CRM Functions
============================ */

export async function getInvoicesByCustomer(
  customerPhone: string
): Promise<Invoice[]> {
  try {
    const q = query(invoicesCol, where('customerPhone', '==', customerPhone));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Invoice),
    }));
  } catch (error) {
    console.error('Error getting invoices by customer:', error);
    throw error;
  }
}

/* ============================
   Reports / ERP Functions
============================ */

export async function getInvoicesByDateRange(
  from: Date,
  to: Date
): Promise<Invoice[]> {
  try {
    const q = query(
      invoicesCol,
      where('createdAt', '>=', Timestamp.fromDate(from)),
      where('createdAt', '<=', Timestamp.fromDate(to))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Invoice),
    }));
  } catch (error) {
    console.error('Error getting invoices by date range:', error);
    throw error;
  }
}

export async function getInvoicesByPaymentMethod(
  method: PaymentMethod
): Promise<Invoice[]> {
  try {
    const q = query(invoicesCol, where('paymentMethod', '==', method));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Invoice),
    }));
  } catch (error) {
    console.error('Error getting invoices by payment method:', error);
    throw error;
  }
}

/* ============================
   Additional Functions (from your request)
============================ */

export async function updatePaymentInfo(
  invoiceId: string,
  paymentData: {
    paymentMethod: PaymentMethod;
    paidAmount: number;
    remainingAmount: number;
    paymentStatus: PaymentStatus;
  }
): Promise<void> {
  try {
    const invoiceRef = doc(db, 'Invoices', invoiceId);

    await updateDoc(invoiceRef, {
      ...paymentData,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating payment info:', error);
    throw error;
  }
}

export async function getInvoicesByDeliveryDateRange(
  from: Date,
  to: Date
): Promise<Invoice[]> {
  try {
    const q = query(
      invoicesCol,
      where('deliveryDate', '>=', Timestamp.fromDate(from)),
      where('deliveryDate', '<=', Timestamp.fromDate(to))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Invoice),
    }));
  } catch (error) {
    console.error('Error getting invoices by delivery date range:', error);
    throw error;
  }
}

export async function getUrgentInvoices(): Promise<Invoice[]> {
  try {
    const q = query(invoicesCol, where('urgent', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Invoice),
    }));
  } catch (error) {
    console.error('Error getting urgent invoices:', error);
    throw error;
  }
}

export async function updateInvoiceDeliveryDate(
  invoiceId: string,
  deliveryDate: Date
): Promise<void> {
  try {
    await updateDoc(doc(db, 'Invoices', invoiceId), {
      deliveryDate: Timestamp.fromDate(deliveryDate),
    });
  } catch (error) {
    console.error('Error updating delivery date:', error);
    throw error;
  }
}

export async function cancelInvoice(
  invoiceId: string,
  reason?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'Invoices', invoiceId), {
      status: 'CANCELLED',
      cancellationReason: reason,
      cancelledAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error cancelling invoice:', error);
    throw error;
  }
}

export async function searchInvoices(searchTerm: string): Promise<Invoice[]> {
  try {
    // Search by invoice number
    const invoiceNoQ = query(
      invoicesCol,
      where('invoiceNo', '>=', searchTerm),
      where('invoiceNo', '<=', searchTerm + '\uf8ff')
    );

    // Search by customer name
    const customerNameQ = query(
      invoicesCol,
      where('customerName', '>=', searchTerm),
      where('customerName', '<=', searchTerm + '\uf8ff')
    );

    // Search by customer phone
    const customerPhoneQ = query(
      invoicesCol,
      where('customerPhone', '>=', searchTerm),
      where('customerPhone', '<=', searchTerm + '\uf8ff')
    );

    const [invoiceNoSnap, customerNameSnap, customerPhoneSnap] =
      await Promise.all([
        getDocs(invoiceNoQ),
        getDocs(customerNameQ),
        getDocs(customerPhoneQ),
      ]);

    // Combine results and remove duplicates
    const allInvoices = new Map<string, Invoice>();

    [
      ...invoiceNoSnap.docs,
      ...customerNameSnap.docs,
      ...customerPhoneSnap.docs,
    ].forEach((d) => {
      allInvoices.set(d.id, { id: d.id, ...(d.data() as Invoice) });
    });

    return Array.from(allInvoices.values());
  } catch (error) {
    console.error('Error searching invoices:', error);
    throw error;
  }
}

/* ============================
   Statistics Functions
============================ */

export async function getDailyRevenue(date: Date): Promise<number> {
  try {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const q = query(
      invoicesCol,
      where('createdAt', '>=', Timestamp.fromDate(startOfDay)),
      where('createdAt', '<=', Timestamp.fromDate(endOfDay)),
      where('paymentStatus', 'in', ['PAID', 'PARTIAL'])
    );

    const snap = await getDocs(q);
    const invoices = snap.docs.map((d) => d.data() as Invoice);

    return invoices.reduce(
      (sum, invoice) => sum + (invoice.paidAmount || 0),
      0
    );
  } catch (error) {
    console.error('Error calculating daily revenue:', error);
    throw error;
  }
}

export async function getMonthlyRevenue(
  year: number,
  month: number
): Promise<number> {
  try {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const q = query(
      invoicesCol,
      where('createdAt', '>=', Timestamp.fromDate(startDate)),
      where('createdAt', '<=', Timestamp.fromDate(endDate)),
      where('paymentStatus', 'in', ['PAID', 'PARTIAL'])
    );

    const snap = await getDocs(q);
    const invoices = snap.docs.map((d) => d.data() as Invoice);

    return invoices.reduce(
      (sum, invoice) => sum + (invoice.paidAmount || 0),
      0
    );
  } catch (error) {
    console.error('Error calculating monthly revenue:', error);
    throw error;
  }
}

/* ============================
   Driver Shift Functions (Stable placeholders)
============================ */

export async function openDriverShift(): Promise<boolean> {
  try {
    // Implementation for opening driver shift
    return true;
  } catch (error) {
    console.error('Error opening driver shift:', error);
    return false;
  }
}

export async function closeDriverShift(): Promise<boolean> {
  try {
    // Implementation for closing driver shift
    return true;
  } catch (error) {
    console.error('Error closing driver shift:', error);
    return false;
  }
}

/* ============================
   Export all functions for convenience
============================ */

export default {
  // Core
  saveInvoice,
  getAllInvoices,
  getInvoiceById,
  getInvoiceByInvoiceNo,

  // Workflow
  getInvoicesByStatus,
  updateInvoiceStatus,

  // Payments
  markInvoiceAsPaid,
  updatePartialPayment,
  deliverInvoiceWithPayment,
  updatePaymentInfo,

  // Delivery
  collectCashOnDelivery,

  // Collections
  getCollectedInvoices,

  // CRM
  getInvoicesByCustomer,

  // Reports
  getInvoicesByDateRange,
  getInvoicesByPaymentMethod,
  getInvoicesByDeliveryDateRange,
  getDailyRevenue,
  getMonthlyRevenue,

  // Search
  searchInvoices,

  // Additional
  getUrgentInvoices,
  updateInvoiceDeliveryDate,
  cancelInvoice,

  // Driver
  openDriverShift,
  closeDriverShift,
};
