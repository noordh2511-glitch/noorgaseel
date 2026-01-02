type ReceiptItem = {
  name: string;
  qty: number;
  price: number;
  total: number;
};

type ReceiptProps = {
  invoice: {
    customerName: string;
    items: ReceiptItem[];
    subtotal: number;
    discountAmount: number;
    total: number;
    paidAmount: number;
    remainingAmount: number;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: Date;
  };
};

export default function Receipt80mm({ invoice }: ReceiptProps) {
  return (
    <div
      style={{
        width: 280, // 80mm
        fontFamily: 'monospace',
        fontSize: 12,
        padding: 8,
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 8 }}>
        <strong>بيت الغسيل والكوي</strong>
        <div>———————</div>
      </div>

      <div>العميل: {invoice.customerName}</div>
      <div>
        التاريخ: {invoice.createdAt.toLocaleDateString()}{' '}
        {invoice.createdAt.toLocaleTimeString()}
      </div>

      <div style={{ margin: '8px 0' }}>————————</div>

      {invoice.items.map((i, idx) => (
        <div key={idx}>
          <div>{i.name}</div>
          <div>
            {i.qty} × {i.price} = {i.total}
          </div>
        </div>
      ))}

      <div style={{ margin: '8px 0' }}>————————</div>

      <div>المجموع: {invoice.subtotal} JD</div>
      <div>الخصم: {invoice.discountAmount} JD</div>
      <div>
        <strong>الإجمالي: {invoice.total} JD</strong>
      </div>

      <div style={{ marginTop: 6 }}>المدفوع: {invoice.paidAmount} JD</div>
      <div>المتبقي: {invoice.remainingAmount} JD</div>

      <div>طريقة الدفع: {invoice.paymentMethod}</div>
      <div>الحالة: {invoice.paymentStatus}</div>

      <div style={{ textAlign: 'center', marginTop: 12 }}>
        شكراً لزيارتكم 🌸
      </div>
    </div>
  );
}
