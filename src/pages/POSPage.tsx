import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import Receipt80mm from '../components/Receipt80mm';
import '../print/receipt80mm.css';

/* ================= TYPES ================= */
type Service = {
  id: string;
  name: string;
  category?: string;
  serviceType?: string;
  price: number;
};

type CartItem = Service & { qty: number };
type DiscountType = 'FIXED' | 'PERCENT';
type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID';

type Invoice = {
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  discountType?: DiscountType;
  discountValue?: number;
  discountAmount: number;
  total: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: PaymentStatus;
  createdAt: Timestamp;
  status: 'NEW' | 'VOID';
  voidedAt?: Timestamp;
};

/* ================= COMPONENT ================= */
export default function POSPage() {
  /* ===== STATE ===== */
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [cart, setCart] = useState<CartItem[]>([]);

  // 👤 العميل
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [customerExists, setCustomerExists] = useState(false);

  // 💰 الدفع والخصم
  const [paidAmount, setPaidAmount] = useState(0);
  const [discountType, setDiscountType] = useState<DiscountType>('FIXED');
  const [discountValue, setDiscountValue] = useState(0);

  // 📄 الفاتورة
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastInvoice, setLastInvoice] = useState<Invoice | null>(null);
  const [lastInvoiceId, setLastInvoiceId] = useState<string | null>(null);
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);

  const phoneRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  /* ================= LOAD SERVICES ================= */
  useEffect(() => {
    async function load() {
      try {
        console.log('جاري تحميل الخدمات...');
        const snap = await getDocs(collection(db, 'services'));
        const data: Service[] = [];

        console.log('عدد المستندات:', snap.docs.length);

        snap.docs.forEach((d, index) => {
          const raw = d.data() as any;
          console.log(`المستند ${index + 1}:`, raw);

          // تحقق من بنية البيانات
          // الخيار 1: إذا كانت الخدمة مباشرة (بدون services map)
          if (raw.name && raw.price !== undefined) {
            const safePrice = Number(raw.price) || 0;
            const category = raw.category?.trim() || 'غير مصنف';
            const name = raw.name?.trim() || `خدمة ${index + 1}`;

            data.push({
              id: d.id,
              name: name,
              category: category,
              serviceType: raw.serviceType || raw.type || 'عام',
              price: safePrice,
            });

            console.log('تمت إضافة خدمة مباشرة:', {
              name: name,
              category: category,
              price: safePrice,
            });
          }
          // الخيار 2: إذا كانت الخدمات مخزنة داخل map
          else if (raw.services && typeof raw.services === 'object') {
            const category = raw.category?.trim() || 'غير مصنف';
            const baseName = raw.name?.trim() || `خدمة ${index + 1}`;

            Object.entries(raw.services).forEach(
              ([serviceType, serviceData]: any) => {
                const safePrice = Number(serviceData?.price) || 0;

                data.push({
                  id: `${d.id}_${serviceType}`,
                  name: baseName,
                  category: category,
                  serviceType: serviceType,
                  price: safePrice,
                });

                console.log('تمت إضافة خدمة من map:', {
                  name: baseName,
                  category: category,
                  serviceType: serviceType,
                  price: safePrice,
                });
              }
            );
          }
        });

        console.log('البيانات المجمعة:', data);
        setServices(data);

        // استخراج التصنيفات الفريدة
        const allCategories = data
          .map((s) => s.category?.trim() || 'غير مصنف')
          .filter((cat) => cat && cat !== '');

        console.log('جميع التصنيفات:', allCategories);

        // إضافة تصنيف "الكل" في البداية
        const uniqueCategories = [
          'الكل',
          ...Array.from(new Set(allCategories)),
        ];
        console.log('التصنيفات الفريدة:', uniqueCategories);

        setCategories(uniqueCategories);
        setSelectedCategory('الكل');
        console.log('التصنيف المحدد: الكل');

        setLoading(false);
        if (phoneRef.current) {
          phoneRef.current.focus();
        }
      } catch (error) {
        console.error('خطأ في تحميل الخدمات:', error);
        setLoading(false);
        alert('خطأ في تحميل الخدمات. تحقق من اتصال الإنترنت وقواعد Firebase.');
      }
    }

    load();
  }, []);

  /* ================= SEARCH CUSTOMER ================= */
  useEffect(() => {
    async function searchCustomer() {
      if (!customerPhone || customerPhone.length < 7) {
        setCustomerExists(false);
        setCustomerId(null);
        // لا نمسح الاسم إذا أدخله المستخدم يدوياً
        if (!customerName) {
          setCustomerName('');
        }
        return;
      }

      try {
        console.log('البحث عن عميل برقم:', customerPhone);
        const q = query(
          collection(db, 'customers'),
          where('phone', '==', customerPhone),
          limit(1)
        );

        const snap = await getDocs(q);

        if (!snap.empty) {
          const docSnap = snap.docs[0];
          const data = docSnap.data();
          setCustomerId(docSnap.id);
          setCustomerName(data.name || '');
          setCustomerExists(true);
          console.log('وجد عميل مسجل:', data.name);
        } else {
          setCustomerExists(false);
          setCustomerId(null);
          console.log('لم يتم العثور على عميل');
        }
      } catch (error) {
        console.error('خطأ في البحث عن العميل:', error);
        // في حالة الخطأ، نعتبره عميل جديد
        setCustomerExists(false);
        setCustomerId(null);
      }
    }

    // تأخير البحث قليلاً لتفادي طلبات كثيرة
    const timeoutId = setTimeout(searchCustomer, 500);
    return () => clearTimeout(timeoutId);
  }, [customerPhone]);

  /* ================= HANDLE ADD NEW CUSTOMER ================= */
  async function handleAddNewCustomer() {
    if (!customerName.trim()) {
      alert('أدخل اسم العميل');
      return;
    }

    if (!customerPhone.trim()) {
      alert('أدخل رقم الهاتف');
      return;
    }

    try {
      setAddingCustomer(true);
      const customerRef = await addDoc(collection(db, 'customers'), {
        name: customerName,
        phone: customerPhone,
        createdAt: Timestamp.now(),
      });

      // نربطه مباشرة بالفاتورة
      setCustomerId(customerRef.id);
      setCustomerExists(true);

      alert('تمت إضافة العميل بنجاح ✅');
    } catch (error) {
      console.error(error);
      alert('خطأ أثناء إضافة العميل');
    } finally {
      setAddingCustomer(false);
    }
  }

  /* ================= FORCE NEW CUSTOMER ================= */
  function forceNewCustomer() {
    setCustomerExists(false);
    setCustomerId(null);
    setCustomerName('');
    setCustomerPhone('');
    if (phoneRef.current) {
      phoneRef.current.focus();
    }
  }

  /* ================= CART LOGIC ================= */
  function addToCart(service: Service) {
    const safePrice = Number(service.price);

    if (Number.isNaN(safePrice) || safePrice < 0) {
      alert(`⚠️ سعر الخدمة "${service.name}" غير صحيح`);
      return;
    }

    setCart((prev) => {
      const found = prev.find((i) => i.id === service.id);
      if (found) {
        return prev.map((i) =>
          i.id === service.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...service, price: safePrice, qty: 1 }];
    });

    console.log('تمت إضافة خدمة إلى السلة:', service.name);
  }

  function changeQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }

  function removeItem(id: string) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  function clearInvoice() {
    if (!window.confirm('هل أنت متأكد من إلغاء الفاتورة؟')) return;
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setPaidAmount(0);
    setDiscountValue(0);
    setCustomerId(null);
    setCustomerExists(false);
    if (phoneRef.current) {
      phoneRef.current.focus();
    }
    console.log('تم مسح الفاتورة');
  }

  /* ================= TOTALS ================= */
  const subtotal = cart.reduce(
    (s, i) => s + Number(i.price) * Number(i.qty),
    0
  );

  const discountAmount =
    discountType === 'FIXED'
      ? Math.min(discountValue, subtotal)
      : Math.min((subtotal * discountValue) / 100, subtotal);

  const grandTotal = Math.max(subtotal - discountAmount, 0);
  const remaining = Math.max(grandTotal - paidAmount, 0);

  const paymentStatus: PaymentStatus =
    paidAmount === 0 ? 'UNPAID' : paidAmount >= grandTotal ? 'PAID' : 'PARTIAL';

  const paymentColor =
    paymentStatus === 'PAID'
      ? 'green'
      : paymentStatus === 'PARTIAL'
      ? '#f59e0b'
      : '#dc2626';

  /* ================= SAVE INVOICE ================= */
  async function saveInvoice() {
    if (!customerName.trim()) return alert('أدخل اسم العميل');
    if (!customerPhone.trim()) return alert('أدخل رقم الهاتف');
    if (cart.length === 0) return alert('السلة فارغة');

    try {
      setSaving(true);
      console.log('جاري حفظ الفاتورة...');

      let finalCustomerId = customerId;

      if (!customerExists) {
        console.log('إنشاء عميل جديد...');
        try {
          const customerRef = await addDoc(collection(db, 'customers'), {
            name: customerName,
            phone: customerPhone,
            createdAt: Timestamp.now(),
          });
          finalCustomerId = customerRef.id;
          console.log('تم إنشاء عميل جديد:', finalCustomerId);
        } catch (error) {
          console.error('خطأ في إنشاء العميل:', error);
          alert('خطأ في إنشاء سجل العميل. تحقق من قواعد Firebase.');
          return;
        }
      }

      const invoiceData: Invoice = {
        customerId: finalCustomerId!,
        customerName,
        customerPhone,
        items: cart,
        subtotal,
        discountType,
        discountValue,
        discountAmount,
        total: grandTotal,
        paidAmount,
        remainingAmount: remaining,
        paymentStatus,
        createdAt: Timestamp.now(),
        status: 'NEW',
      };

      console.log('بيانات الفاتورة:', invoiceData);

      const invoiceRef = await addDoc(collection(db, 'invoices'), invoiceData);
      console.log('تم حفظ الفاتورة:', invoiceRef.id);

      await addDoc(collection(db, 'customer_ledger'), {
        customerId: finalCustomerId,
        type: 'INVOICE',
        debit: grandTotal,
        credit: paidAmount,
        balance: remaining,
        invoiceId: invoiceRef.id,
        createdAt: Timestamp.now(),
      });

      setLastInvoice(invoiceData);
      setLastInvoiceId(invoiceRef.id);

      // 🔹 إظهار رسالة نجاح
      alert('تم حفظ الفاتورة بنجاح ✅');

      // 🔹 مسح السلة لبدء فاتورة جديدة
      clearInvoice();

      // 🔹 عرض نافذة معاينة الفاتورة تلقائياً
      setShowInvoicePreview(true);
    } catch (error) {
      console.error('خطأ في حفظ الفاتورة:', error);
      alert('حدث خطأ في حفظ الفاتورة. تحقق من اتصال الإنترنت وقواعد Firebase.');
    } finally {
      setSaving(false);
    }
  }

  /* ================= VOID INVOICE ================= */
  async function voidLastInvoice() {
    if (!lastInvoice || !lastInvoiceId) return;

    const confirmVoid = confirm('هل أنت متأكد من إلغاء الفاتورة؟');
    if (!confirmVoid) return;

    setSaving(true);

    try {
      await updateDoc(doc(db, 'invoices', lastInvoiceId), {
        status: 'VOID',
        voidedAt: Timestamp.now(),
      });

      await addDoc(collection(db, 'customer_ledger'), {
        customerId: lastInvoice.customerId,
        type: 'VOID',
        debit: 0,
        credit: lastInvoice.total,
        balance: 0,
        invoiceId: lastInvoiceId,
        createdAt: Timestamp.now(),
      });

      alert('تم إلغاء الفاتورة بنجاح ❌');
      console.log('تم إلغاء الفاتورة:', lastInvoiceId);
    } catch (error) {
      console.error('خطأ في إلغاء الفاتورة:', error);
      alert('حدث خطأ في إلغاء الفاتورة');
    }

    setLastInvoice(null);
    setLastInvoiceId(null);
    setSaving(false);
  }

  /* ================= KEYBOARD SHORTCUTS ================= */
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Enter' && !saving && cart.length > 0) {
        e.preventDefault();
        saveInvoice();
      }

      if (e.key === 'Escape') {
        clearInvoice();
      }

      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        if (lastInvoice) window.print();
      }

      if (e.ctrlKey && e.key === '+') {
        const last = cart[cart.length - 1];
        if (last) changeQty(last.id, 1);
      }

      if (e.ctrlKey && e.key === '-') {
        const last = cart[cart.length - 1];
        if (last) changeQty(last.id, -1);
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [cart, lastInvoice, saving]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          flexDirection: 'column',
        }}
      >
        <p>جاري تحميل الخدمات...</p>
        <p style={{ fontSize: '14px', color: '#6b7280' }}>
          تحميل الخدمات من قاعدة البيانات
        </p>
      </div>
    );
  }

  // تصفية الخدمات بناءً على التصنيف المحدد
  const filteredServices =
    selectedCategory === 'الكل'
      ? services
      : services.filter((s) => (s.category || 'غير مصنف') === selectedCategory);

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '200px 1fr 1fr',
          gap: 16,
          maxWidth: 1200,
          margin: '0 auto',
          minHeight: '100vh',
          padding: '20px 0',
        }}
      >
        {/* القسم الأول: التصنيفات */}
        <div style={{ borderRight: '1px solid #e5e7eb', paddingRight: 16 }}>
          <h4>التصنيفات ({categories.length})</h4>

          {categories.length === 0 ? (
            <div
              style={{
                padding: 12,
                background: '#fef3c7',
                borderRadius: 6,
                textAlign: 'center',
              }}
            >
              <p style={{ margin: 0, color: '#92400e' }}>لا توجد تصنيفات</p>
            </div>
          ) : (
            categories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                style={{
                  width: '100%',
                  padding: 12,
                  marginBottom: 8,
                  background: c === selectedCategory ? '#2563eb' : '#f3f4f6',
                  color: c === selectedCategory ? '#fff' : '#000',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  textAlign: 'right',
                  fontSize: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{c}</span>
                {c === selectedCategory && <span>✓</span>}
              </button>
            ))
          )}
        </div>

        {/* القسم الثاني: الخدمات */}
        <div style={{ borderRight: '1px solid #e5e7eb', paddingRight: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <h4 style={{ margin: 0 }}>
              {selectedCategory === 'الكل' ? 'جميع الخدمات' : selectedCategory}
              <span
                style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  marginRight: '8px',
                }}
              >
                ({filteredServices.length} خدمة)
              </span>
            </h4>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              إجمالي الخدمات: {services.length}
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div
              style={{
                padding: 20,
                background: '#f3f4f6',
                borderRadius: 6,
                textAlign: 'center',
              }}
            >
              <p style={{ margin: 0, color: '#6b7280' }}>
                لا توجد خدمات في هذا التصنيف
              </p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
              }}
            >
              {filteredServices.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 6,
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    transition: 'transform 0.2s',
                    cursor: 'pointer',
                  }}
                  onClick={() => addToCart(s)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow =
                      '0 4px 6px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow =
                      '0 1px 3px rgba(0,0,0,0.1)';
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      padding: 12,
                      background: 'none',
                      border: 'none',
                      textAlign: 'right',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                    }}
                  >
                    <strong style={{ fontSize: 14 }}>{s.name}</strong>
                    {s.serviceType && s.serviceType !== 'عام' && (
                      <div
                        style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}
                      >
                        {s.serviceType}
                      </div>
                    )}
                    <div
                      style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}
                    >
                      {s.category || 'غير مصنف'}
                    </div>
                  </div>

                  <div
                    style={{
                      width: 80,
                      padding: 12,
                      background: s.price === 0 ? '#fef3c7' : '#f8fafc',
                      borderLeft: '1px solid #e5e7eb',
                      textAlign: 'center',
                      color: s.price === 0 ? '#d97706' : '#059669',
                      fontWeight: 'bold',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    {s.price === 0 ? (
                      <span style={{ fontSize: 12 }}>مجاني</span>
                    ) : (
                      <>
                        <span style={{ fontSize: 14 }}>{s.price}</span>
                        <span style={{ fontSize: 10, color: '#6b7280' }}>
                          دينار
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* القسم الثالث: الفاتورة */}
        <div>
          <h4 style={{ marginBottom: 16 }}>الفاتورة ({cart.length} عنصر)</h4>

          {/* معلومات العميل */}
          <div style={{ marginBottom: 16 }}>
            <input
              ref={phoneRef}
              placeholder="رقم الهاتف (مطلوب)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              style={{
                width: '100%',
                padding: 10,
                marginBottom: 8,
                border: '1px solid #d1d5db',
                borderRadius: 6,
              }}
            />

            <input
              placeholder="اسم العميل (مطلوب)"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              style={{
                width: '100%',
                padding: 10,
                marginBottom: 8,
                border: '1px solid #d1d5db',
                borderRadius: 6,
              }}
            />

            <div
              style={{
                fontSize: 14,
                color: customerExists ? '#059669' : '#2563eb',
                padding: 8,
                background: customerExists ? '#dcfce7' : '#dbeafe',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: 8,
              }}
            >
              {customerExists ? (
                <>
                  <span>✔</span>
                  <span>عميل مسجّل</span>
                </>
              ) : customerName.trim() && customerPhone.trim() ? (
                <>
                  <span>🆕</span>
                  <span>عميل جديد - جاهز للتسجيل</span>
                </>
              ) : (
                <>
                  <span>ℹ️</span>
                  <span>أدخل بيانات العميل</span>
                </>
              )}
            </div>

            {/* زر إضافة عميل جديد */}
            {!customerExists && customerName.trim() && customerPhone.trim() ? (
              <button
                onClick={handleAddNewCustomer}
                disabled={addingCustomer}
                style={{
                  width: '100%',
                  padding: 10,
                  background: addingCustomer ? '#9ca3af' : '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: addingCustomer ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  marginBottom: 8,
                }}
              >
                {addingCustomer ? 'جاري التسجيل...' : '➕ إضافة عميل جديد'}
              </button>
            ) : null}

            {/* زر تحويل إلى عميل جديد */}
            {customerExists ? (
              <button
                onClick={forceNewCustomer}
                style={{
                  width: '100%',
                  padding: 10,
                  background: '#f59e0b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                🔄 التعامل كعميل جديد
              </button>
            ) : null}
          </div>

          {/* الخصم */}
          <div
            style={{
              marginBottom: 16,
              padding: 12,
              background: '#fef3c7',
              borderRadius: 6,
            }}
          >
            <h5 style={{ marginTop: 0, marginBottom: 8 }}>الخصم</h5>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as DiscountType)
                }
                style={{
                  flex: 1,
                  padding: 8,
                  border: '1px solid #d1d5db',
                  borderRadius: 6,
                }}
              >
                <option value="FIXED">مبلغ ثابت</option>
                <option value="PERCENT">نسبة مئوية</option>
              </select>
              <input
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                placeholder={discountType === 'FIXED' ? 'دينار' : '%'}
                style={{
                  flex: 1,
                  padding: 8,
                  border: '1px solid #d1d5db',
                  borderRadius: 6,
                }}
              />
            </div>
          </div>

          {/* السلة */}
          <div style={{ marginBottom: 16, maxHeight: 300, overflowY: 'auto' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <h5 style={{ margin: 0 }}>السلة</h5>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  style={{
                    padding: '4px 8px',
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 4,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  إفراغ السلة
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  color: '#9ca3af',
                  padding: 16,
                  background: '#f9fafb',
                  borderRadius: 6,
                }}
              >
                السلة فارغة - اختر خدمات من القسم الأيسر
              </div>
            ) : (
              cart.map((i) => (
                <div
                  key={i.id}
                  style={{
                    padding: 12,
                    marginBottom: 8,
                    background: '#f9fafb',
                    borderRadius: 6,
                    border: '1px solid #e5e7eb',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <strong style={{ display: 'block' }}>{i.name}</strong>
                      {i.serviceType && i.serviceType !== 'عام' && (
                        <div style={{ fontSize: 12, color: '#6b7280' }}>
                          {i.serviceType}
                        </div>
                      )}
                      <div
                        style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}
                      >
                        {i.price === 0 ? 'مجاني' : `${i.price} دينار`}
                      </div>
                    </div>
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          changeQty(i.id, -1);
                        }}
                        style={{
                          padding: '4px 8px',
                          background: '#ef4444',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                        }}
                      >
                        -
                      </button>
                      <span
                        style={{
                          minWidth: 24,
                          textAlign: 'center',
                          fontWeight: 'bold',
                        }}
                      >
                        {i.qty}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          changeQty(i.id, 1);
                        }}
                        style={{
                          padding: '4px 8px',
                          background: '#10b981',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                        }}
                      >
                        +
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(i.id);
                        }}
                        style={{
                          padding: '4px 8px',
                          background: '#9ca3af',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                        }}
                      >
                        ❌
                      </button>
                    </div>
                  </div>
                  <div
                    style={{
                      textAlign: 'left',
                      fontSize: 14,
                      color: i.price === 0 ? '#d97706' : '#059669',
                      marginTop: 4,
                      fontWeight: 'bold',
                    }}
                  >
                    المجموع:{' '}
                    {i.price === 0 ? 'مجاني' : `${i.price * i.qty} دينار`}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* الإجماليات */}
          <div
            style={{
              marginBottom: 16,
              padding: 16,
              background: '#f8fafc',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 4,
              }}
            >
              <span>المجموع الفرعي:</span>
              <span style={{ fontWeight: 'bold' }}>
                {subtotal.toFixed(2)} دينار
              </span>
            </div>
            {discountAmount > 0 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                  color: '#dc2626',
                }}
              >
                <span>الخصم:</span>
                <span>-{discountAmount.toFixed(2)} دينار</span>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 8,
                fontWeight: 'bold',
                fontSize: '16px',
              }}
            >
              <span>الإجمالي:</span>
              <span>{grandTotal.toFixed(2)} دينار</span>
            </div>

            <hr style={{ margin: '12px 0' }} />

            <div style={{ marginBottom: 12 }}>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
                placeholder="المبلغ المدفوع"
                style={{
                  width: '100%',
                  padding: 10,
                  border: '1px solid #d1d5db',
                  borderRadius: 6,
                  fontSize: '16px',
                  textAlign: 'center',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 8,
                fontSize: '15px',
              }}
            >
              <span>المتبقي:</span>
              <strong>{remaining.toFixed(2)} دينار</strong>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 12px',
                background:
                  paymentColor === 'green'
                    ? '#dcfce7'
                    : paymentColor === '#f59e0b'
                    ? '#fef3c7'
                    : '#fee2e2',
                borderRadius: 6,
                marginTop: 8,
              }}
            >
              <span>حالة الدفع:</span>
              <span
                style={{
                  color: paymentColor,
                  fontWeight: 'bold',
                  fontSize: '14px',
                }}
              >
                {paymentStatus === 'PAID'
                  ? 'مدفوع'
                  : paymentStatus === 'PARTIAL'
                  ? 'جزئي'
                  : 'غير مدفوع'}
              </span>
            </div>
          </div>

          {/* الأزرار */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              onClick={saveInvoice}
              disabled={saving || cart.length === 0}
              style={{
                padding: 14,
                background: saving
                  ? '#9ca3af'
                  : cart.length === 0
                  ? '#cbd5e1'
                  : '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                fontSize: 16,
                fontWeight: 'bold',
                cursor: cart.length === 0 || saving ? 'not-allowed' : 'pointer',
              }}
            >
              {saving
                ? 'جاري الحفظ...'
                : cart.length === 0
                ? 'السلة فارغة'
                : 'حفظ الفاتورة (Enter)'}
            </button>

            {/* أزرار الفاتورة الأخيرة */}
            {lastInvoice && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  {/* زر عرض الفاتورة */}
                  <button
                    onClick={() => {
                      setShowInvoicePreview(true);
                    }}
                    style={{
                      flex: 1,
                      padding: 12,
                      background: '#0ea5e9',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    👁️ عرض الفاتورة
                  </button>

                  {/* زر الطباعة */}
                  <button
                    onClick={() => window.print()}
                    style={{
                      flex: 1,
                      padding: 12,
                      background: '#2563eb',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    🖨️ طباعة الفاتورة
                  </button>
                </div>

                {/* زر الانتقال إلى workflow */}
                <button
                  onClick={() => {
                    if (lastInvoiceId) {
                      navigate(`/workflow/${lastInvoiceId}`);
                    }
                  }}
                  style={{
                    padding: 12,
                    background: '#7c3aed',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                >
                  🚀 الانتقال إلى متابعة الخدمة
                </button>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={clearInvoice}
                style={{
                  flex: 1,
                  padding: 12,
                  background: '#dc2626',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                🗑️ إلغاء الفاتورة (Esc)
              </button>

              {lastInvoice && (
                <button
                  onClick={voidLastInvoice}
                  style={{
                    flex: 1,
                    padding: 12,
                    background: '#f59e0b',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                >
                  ❌ إلغاء الفاتورة السابقة
                </button>
              )}
            </div>
          </div>

          {/* إيصال الطباعة */}
          {lastInvoice && (
            <div style={{ display: 'none' }}>
              <Receipt80mm invoice={lastInvoice} />
            </div>
          )}
        </div>
      </div>

      {/* معاينة الفاتورة في نافذة منبثقة */}
      {showInvoicePreview && lastInvoice && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: 16,
              borderRadius: 8,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ textAlign: 'right', marginBottom: 8 }}>
              <button
                onClick={() => setShowInvoicePreview(false)}
                style={{
                  padding: '6px 12px',
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                ✖ إغلاق
              </button>
            </div>

            <Receipt80mm invoice={lastInvoice} />
          </div>
        </div>
      )}
    </>
  );
}
