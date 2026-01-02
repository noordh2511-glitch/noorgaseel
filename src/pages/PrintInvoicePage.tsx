import { useEffect } from 'react';
import Receipt80mm from '../components/Receipt80mm';
import { Invoice } from '../services/invoicesService';

export default function PrintInvoicePage({ invoice }: { invoice: Invoice }) {
  useEffect(() => {
    setTimeout(() => {
      window.print();
    }, 500);
  }, []);

  return (
    <div>
      <Receipt80mm invoice={invoice} copyType="CUSTOMER" />

      <div style={{ height: 40 }} />

      <Receipt80mm invoice={invoice} copyType="SHOP" />
    </div>
  );
}
