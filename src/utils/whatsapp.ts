import { Invoice } from '../services/invoicesService';

export function openWhatsApp(inv: Invoice) {
  if (!inv.customerPhone) {
    alert('رقم هاتف العميل غير موجود');
    return;
  }

  const phone = normalizePhone(inv.customerPhone);

  const message = buildMessage(inv);

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  window.open(url, '_blank');
}

function normalizePhone(phone: string) {
  let p = phone.replace(/\D/g, '');
  if (p.startsWith('0')) p = '962' + p.slice(1);
  if (!p.startsWith('962')) p = '962' + p;
  return p;
}

function buildMessage(inv: Invoice) {
  let msg = `مرحبًا ${inv.customerName || ''}\n\n`;
  msg += `فاتورتك رقم ${inv.invoiceNo}\n`;

  if (inv.remainingAmount && inv.remainingAmount > 0) {
    msg += `المبلغ المتبقي: ${inv.remainingAmount} دينار\n`;
  }

  if (inv.deliveryDate) {
    const d = inv.deliveryDate.toDate();
    const today = new Date();
    if (d < today) {
      msg += `⚠️ الفاتورة متأخرة عن موعد التسليم\n`;
    }
  }

  msg += `\nيرجى التواصل معنا لاستلام الطلب.\n`;
  msg += `بيت الغسيل والكوي`;

  return msg;
}
