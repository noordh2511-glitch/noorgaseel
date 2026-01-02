import { getAllInvoices } from './invoicesService';

export async function getReportByCashier(cashierName: string) {
  const invoices = await getAllInvoices();

  const filtered = invoices.filter((i) => i.cashierName === cashierName);

  const totalInvoices = filtered.length;
  const totalSales = filtered.reduce((s, i) => s + i.total, 0);
  const totalDiscount = filtered.reduce((s, i) => s + i.discountAmount, 0);

  return {
    totalInvoices,
    totalSales,
    totalDiscount,
    net: totalSales - totalDiscount,
  };
}
