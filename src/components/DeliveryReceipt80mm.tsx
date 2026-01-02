import { Invoice } from '../services/invoicesService';

export default function DeliveryReceipt80mm({ invoice }: { invoice: Invoice }) {
  return (
    <div
      id="delivery-receipt"
      style={{
        width: '80mm',
        fontFamily: 'monospace',
        fontSize: 12,
        padding: 8,
      }}
    >
      <center>
        <strong>بيت الغسيل والكوي</strong>
        <div>ناعور – مجمع سعود</div>
        <hr />
      </center>

      <div>رقم الفاتورة: {invoice.invoiceNo}</div>
      <div>العميل: {invoice.customerName}</div>
      <div>الهاتف: {invoice.customerPhone}</div>

      <hr />

      <div>🚚 توصيل</div>
      <div>المنطقة: {invoice.delivery?.area}</div>
      <div>أجرة التوصيل: {invoice.delivery?.fee} JD</div>

      <hr />

      <div>الإجمالي: {invoice.total} JD</div>
      <div>المدفوع: {invoice.paid} JD</div>
      <div>
        <strong>المتبقي: {invoice.remaining} JD</strong>
      </div>

      <hr />

      <div style={{ marginTop: 20 }}>
        توقيع المستلم:
        <div
          style={{
            marginTop: 30,
            borderBottom: '1px dashed black',
          }}
        />
      </div>

      <hr />

      <center>
        <small>أقرّ باستلام الطلب بحالة جيدة</small>
      </center>
    </div>
  );
}
