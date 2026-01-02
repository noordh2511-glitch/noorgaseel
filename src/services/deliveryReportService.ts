import { getAllInvoices } from './invoicesService';
import { Invoice } from './invoicesService';

export type DeliveryReportRow = {
  invoiceNo: string;
  customerName: string;
  amountCollected: number;
};

export type DriverDeliveryReport = {
  driverName: string;
  totalCollected: number;
  deliveries: DeliveryReportRow[];
};

export async function getDriverDeliveryReport(
  driverName: string
): Promise<DriverDeliveryReport> {
  const invoices = await getAllInvoices();

  const delivered = invoices.filter(
    (i) =>
      i.status === 'PAID' &&
      i.collectedOnDelivery &&
      i.cashierName === driverName
  );

  const deliveries = delivered.map((i) => ({
    invoiceNo: i.invoiceNo,
    customerName: i.customerName,
    amountCollected: i.collectedOnDelivery || 0,
  }));

  const totalCollected = deliveries.reduce(
    (sum, d) => sum + d.amountCollected,
    0
  );

  return {
    driverName,
    totalCollected,
    deliveries,
  };
}
