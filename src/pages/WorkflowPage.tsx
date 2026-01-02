import { useEffect, useMemo, useState } from 'react';
import {
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  getInvoicesByStatus,
  updateInvoiceStatus,
  updatePartialPayment,
  markInvoiceAsPaid,
} from '../services/invoicesService';
import { Timestamp } from 'firebase/firestore';
import { openWhatsApp } from '../utils/whatsapp';

/* ===============================
   Helpers
================================ */
const columns = [
  { key: 'NEW', label: '🆕 جديد' },
  { key: 'WASHING', label: '🧼 غسيل' },
  { key: 'READY', label: '✅ جاهز' },
  { key: 'DELIVERED', label: '📦 تم التسليم' },
];

const statusLabels: Record<string, string> = {
  NEW: '🆕 جديد',
  WASHING: '🧼 غسيل',
  READY: '✅ جاهز',
  DELIVERED: '📦 تم التسليم',
};

const paymentColors: Record<string, string> = {
  PAID: 'green',
  PARTIAL: 'orange',
  UNPAID: 'red',
};

const STATUS_FLOW: InvoiceStatus[] = ['NEW', 'WASHING', 'READY', 'DELIVERED'];

function isLate(invoice: Invoice) {
  if (!invoice.deliveryDate || invoice.status === 'DELIVERED') return false;
  return invoice.deliveryDate.toDate() < new Date();
}

function isToday(invoice: Invoice) {
  if (!invoice.deliveryDate) return false;
  const deliveryDate = invoice.deliveryDate.toDate();
  const today = new Date();
  return (
    deliveryDate.getDate() === today.getDate() &&
    deliveryDate.getMonth() === today.getMonth() &&
    deliveryDate.getFullYear() === today.getFullYear()
  );
}

function getBadge(invoice: Invoice) {
  if (invoice.status === 'DELIVERED') return '🚚 مسلّمة';
  if (isLate(invoice)) return '⏰ متأخرة';
  if (isToday(invoice)) return '📅 اليوم';
  return '✅ ضمن الوقت';
}

function getCardColor(invoice: Invoice) {
  if (invoice.status === 'DELIVERED') return '#e3f2fd';
  if (isLate(invoice)) return '#fdecea';
  if (isToday(invoice)) return '#fff8e1';
  return '#e8f5e9';
}

/* ===============================
   Small Components
================================ */
function AlertBox({ color, text }: { color: string; text: string }) {
  return (
    <div
      style={{
        background: color,
        border: '1px solid #ddd',
        borderRadius: 6,
        padding: 10,
        marginBottom: 8,
        fontWeight: 'bold',
      }}
    >
      {text}
    </div>
  );
}

export default function WorkflowPage() {
  const [viewMode, setViewMode] = useState<'KANBAN' | 'LIST'>('KANBAN');
  const [selectedStatus, setSelectedStatus] = useState<InvoiceStatus>('NEW');

  /* ===== Data States ===== */
  const [kanbanData, setKanbanData] = useState<Record<string, Invoice[]>>({});
  const [listInvoices, setListInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  /* ===== Modal States ===== */
  const [showModal, setShowModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [paidAmount, setPaidAmount] = useState(0);

  /* ===== Quick Actions Modal States ===== */
  const [showQuickActionsModal, setShowQuickActionsModal] = useState(false);
  const [selectedForQuickActions, setSelectedForQuickActions] =
    useState<Invoice | null>(null);

  /* ===== Counters ===== */
  const [kanbanCounters, setKanbanCounters] = useState({ late: 0, today: 0 });
  const listCounters = useMemo(() => {
    let late = 0;
    let today = 0;
    listInvoices.forEach((invoice) => {
      if (isLate(invoice)) late++;
      else if (isToday(invoice)) today++;
    });
    return { late, today };
  }, [listInvoices]);

  /* ===== Load Data ===== */
  async function loadAllColumns() {
    setLoading(true);
    const result: Record<string, Invoice[]> = {};
    let totalLate = 0;
    let totalToday = 0;

    for (const col of columns) {
      const data = await getInvoicesByStatus(col.key as InvoiceStatus);

      // Calculate counters for all invoices
      data.forEach((invoice) => {
        if (isLate(invoice)) totalLate++;
        else if (isToday(invoice)) totalToday++;
      });

      // Sort each column: late first, then today, then others
      const sorted = [...data].sort((a, b) => {
        if (isLate(a) && !isLate(b)) return -1;
        if (!isLate(a) && isLate(b)) return 1;
        if (isToday(a) && !isToday(b)) return -1;
        if (!isToday(a) && isToday(b)) return 1;
        return 0;
      });

      result[col.key] = sorted;
    }

    setKanbanData(result);
    setKanbanCounters({ late: totalLate, today: totalToday });
    setLoading(false);
  }

  async function loadListData(status: InvoiceStatus) {
    setLoading(true);
    const data = await getInvoicesByStatus(status);

    // Sort: late first, then today, then others
    const sorted = [...data].sort((a, b) => {
      if (isLate(a) && !isLate(b)) return -1;
      if (!isLate(a) && isLate(b)) return 1;
      if (isToday(a) && !isToday(b)) return -1;
      if (!isToday(a) && isToday(b)) return 1;
      return 0;
    });

    setListInvoices(sorted);
    setLoading(false);
  }

  /* ===== Initial Load ===== */
  useEffect(() => {
    if (viewMode === 'KANBAN') {
      loadAllColumns();
    } else {
      loadListData(selectedStatus);
    }
  }, [viewMode, selectedStatus]);

  /* ===== Refresh Data ===== */
  function refreshData() {
    if (viewMode === 'KANBAN') {
      loadAllColumns();
    } else {
      loadListData(selectedStatus);
    }
  }

  /* ===== Move to Next Status ===== */
  async function moveNext(invoice: Invoice) {
    const currentIndex = STATUS_FLOW.indexOf(invoice.status);
    if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) return;

    const nextStatus = STATUS_FLOW[currentIndex + 1];

    if (nextStatus === 'DELIVERED') {
      openQuickActions(invoice);
    } else {
      await updateInvoiceStatus(invoice.id!, nextStatus);
      refreshData();
    }
  }

  /* ===== Delivery Functions (Combined) ===== */
  async function deliverUnpaid(invoice: Invoice) {
    await updateInvoiceStatus(invoice.id!, 'DELIVERED');
    refreshData();
    setShowQuickActionsModal(false);
  }

  async function deliverCash(invoice: Invoice) {
    await markInvoiceAsPaid(invoice.id!, 'CASH');
    await updateInvoiceStatus(invoice.id!, 'DELIVERED');
    refreshData();
    setShowQuickActionsModal(false);
  }

  async function deliverPartial(
    invoice: Invoice,
    amount: number,
    method: PaymentMethod
  ) {
    const remaining = invoice.total - amount;
    await updatePartialPayment(invoice.id!, amount, remaining, method);
    await updateInvoiceStatus(invoice.id!, 'DELIVERED');
    refreshData();
    setShowQuickActionsModal(false);
  }

  /* ===== Open Quick Actions Modal ===== */
  function openQuickActions(invoice: Invoice) {
    setSelectedForQuickActions(invoice);
    setShowQuickActionsModal(true);
  }

  /* ===============================
     Invoice Card Component
  =============================== */
  function InvoiceCard({
    invoice,
    status,
  }: {
    invoice: Invoice;
    status?: string;
  }) {
    const late = isLate(invoice);
    const today = isToday(invoice);

    return (
      <div
        style={{
          background: getCardColor(invoice),
          border: '1px solid #ccc',
          borderRadius: 8,
          padding: 12,
          marginBottom: 8,
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <strong style={{ fontSize: '14px', display: 'block' }}>
              {invoice.invoiceNo}
            </strong>
            <span
              style={{
                color: paymentColors[invoice.paymentStatus],
                fontWeight: 'bold',
                fontSize: '12px',
                display: 'inline-block',
                marginTop: 2,
              }}
            >
              {invoice.paymentStatus}
            </span>
          </div>
          <span style={{ fontSize: '12px', fontWeight: 'bold' }}>
            {getBadge(invoice)}
          </span>
        </div>

        <div style={{ marginTop: 8, fontSize: '14px' }}>
          👤 {invoice.customerName}
        </div>
        <div style={{ fontSize: '12px', color: '#666', marginTop: 2 }}>
          📞 {invoice.customerPhone}
        </div>
        <div style={{ marginTop: 6, fontWeight: 'bold', fontSize: '14px' }}>
          {invoice.total} JD
        </div>

        {invoice.deliveryDate && (
          <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
            📅 التسليم: {invoice.deliveryDate.toDate().toLocaleDateString()}
          </div>
        )}

        <div
          style={{
            marginTop: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {invoice.status === 'READY' ? (
            <>
              <button
                onClick={() => openQuickActions(invoice)}
                style={{
                  fontSize: '12px',
                  padding: '6px 10px',
                  background: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                🚚 تسليم
              </button>
              {invoice.customerPhone && (
                <button
                  style={{
                    background: '#25D366',
                    color: 'white',
                    padding: '6px 10px',
                    borderRadius: 4,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '12px',
                  }}
                  onClick={() => openWhatsApp(invoice)}
                >
                  📲 إرسال واتساب
                </button>
              )}
            </>
          ) : invoice.status !== 'DELIVERED' ? (
            <button
              onClick={() => moveNext(invoice)}
              style={{
                fontSize: '12px',
                padding: '6px 10px',
                background: '#4caf50',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
              }}
            >
              ▶️ للمرحلة التالية
            </button>
          ) : (
            <div
              style={{
                color: 'green',
                fontSize: '12px',
                textAlign: 'center',
                padding: '4px 0',
              }}
            >
              ✓ تم التسليم
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ===== Get Current Counters ===== */
  const currentCounters = viewMode === 'KANBAN' ? kanbanCounters : listCounters;

  return (
    <div
      style={{ padding: 20, minHeight: '100vh', backgroundColor: '#f5f5f5' }}
    >
      <div
        style={{
          marginBottom: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2 style={{ margin: 0 }}>📦 سير العمل - Workflow</h2>

        {/* View Mode Toggle */}
        <div>
          <button
            onClick={() => setViewMode('KANBAN')}
            style={{
              padding: '8px 16px',
              marginRight: 10,
              background: viewMode === 'KANBAN' ? '#4f46e5' : '#e5e7eb',
              color: viewMode === 'KANBAN' ? '#fff' : '#374151',
              border: 'none',
              borderRadius: 6,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            📋 عرض الأعمدة
          </button>
          <button
            onClick={() => setViewMode('LIST')}
            style={{
              padding: '8px 16px',
              background: viewMode === 'LIST' ? '#4f46e5' : '#e5e7eb',
              color: viewMode === 'LIST' ? '#fff' : '#374151',
              border: 'none',
              borderRadius: 6,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            📄 عرض القائمة
          </button>
        </div>
      </div>

      {/* Alerts */}
      <div style={{ marginBottom: 16 }}>
        {currentCounters.late > 0 && (
          <AlertBox
            color="#fdecea"
            text={`❗ ${currentCounters.late} فواتير متأخرة`}
          />
        )}
        {currentCounters.today > 0 && (
          <AlertBox
            color="#fff8e1"
            text={`⏰ ${currentCounters.today} فواتير موعدها اليوم`}
          />
        )}
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          marginBottom: 20,
          padding: '12px 16px',
          backgroundColor: 'white',
          borderRadius: 8,
          border: '1px solid #e5e7eb',
          fontSize: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 12,
              height: 12,
              backgroundColor: '#fdecea',
              border: '1px solid #fca5a5',
            }}
          ></div>
          <span>⏰ متأخرة</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 12,
              height: 12,
              backgroundColor: '#fff8e1',
              border: '1px solid #fcd34d',
            }}
          ></div>
          <span>📅 اليوم</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 12,
              height: 12,
              backgroundColor: '#e8f5e9',
              border: '1px solid #86efac',
            }}
          ></div>
          <span>✅ ضمن الوقت</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 12,
              height: 12,
              backgroundColor: '#e3f2fd',
              border: '1px solid #93c5fd',
            }}
          ></div>
          <span>🚚 مسلّمة</span>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
          جاري تحميل الفواتير...
        </div>
      ) : (
        <>
          {viewMode === 'KANBAN' ? (
            /* ===== KANBAN VIEW ===== */
            <div
              style={{
                display: 'flex',
                height: 'calc(100vh - 260px)',
                gap: 16,
              }}
            >
              {columns.map((col) => (
                <div
                  key={col.key}
                  style={{
                    flex: 1,
                    border: '1px solid #e5e7eb',
                    borderRadius: 12,
                    padding: 16,
                    backgroundColor: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  }}
                >
                  <h3
                    style={{
                      textAlign: 'center',
                      margin: '0 0 16px 0',
                      paddingBottom: 12,
                      borderBottom: '2px solid #e5e7eb',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: '#374151',
                    }}
                  >
                    {col.label}{' '}
                    <span
                      style={{
                        backgroundColor: '#e5e7eb',
                        padding: '2px 8px',
                        borderRadius: 12,
                        fontSize: '12px',
                        marginLeft: 6,
                      }}
                    >
                      {kanbanData[col.key]?.length || 0}
                    </span>
                  </h3>
                  <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
                    {kanbanData[col.key]?.map((invoice) => (
                      <InvoiceCard
                        key={invoice.id}
                        invoice={invoice}
                        status={col.key}
                      />
                    ))}
                    {(!kanbanData[col.key] ||
                      kanbanData[col.key].length === 0) && (
                      <div
                        style={{
                          textAlign: 'center',
                          color: '#9ca3af',
                          padding: 20,
                          fontSize: '14px',
                          border: '1px dashed #d1d5db',
                          borderRadius: 8,
                          marginTop: 8,
                        }}
                      >
                        لا يوجد فواتير
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ===== LIST VIEW ===== */
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: 12,
                padding: 20,
                border: '1px solid #e5e7eb',
              }}
            >
              {/* Status Tabs */}
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  marginBottom: 24,
                  paddingBottom: 16,
                  borderBottom: '2px solid #f3f4f6',
                }}
              >
                {STATUS_FLOW.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedStatus(s)}
                    style={{
                      padding: '10px 20px',
                      background: selectedStatus === s ? '#4f46e5' : '#f3f4f6',
                      color: selectedStatus === s ? '#fff' : '#374151',
                      border: 'none',
                      borderRadius: 8,
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontSize: '14px',
                      transition: 'all 0.2s',
                    }}
                  >
                    {statusLabels[s]}
                  </button>
                ))}
              </div>

              {/* Invoice List */}
              {listInvoices.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: 40,
                    color: '#9ca3af',
                    fontSize: '16px',
                  }}
                >
                  لا يوجد فواتير في هذا القسم
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: 16,
                  }}
                >
                  {listInvoices.map((invoice) => (
                    <InvoiceCard key={invoice.id} invoice={invoice} />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ===== QUICK ACTIONS MODAL ===== */}
      {showQuickActionsModal && selectedForQuickActions && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: 28,
              width: 500,
              borderRadius: 12,
              boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: 20, color: '#1f2937' }}>
              تسليم الفاتورة - {selectedForQuickActions.invoiceNo}
            </h3>

            <div
              style={{
                marginBottom: 24,
                padding: 16,
                backgroundColor: '#f9fafb',
                borderRadius: 8,
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <strong>العميل:</strong> {selectedForQuickActions.customerName}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>الهاتف:</strong> {selectedForQuickActions.customerPhone}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>الإجمالي:</strong>{' '}
                <span style={{ fontWeight: 'bold', color: '#059669' }}>
                  {selectedForQuickActions.total} JD
                </span>
              </div>
              {selectedForQuickActions.deliveryDate && (
                <div>
                  <strong>تاريخ التسليم:</strong>{' '}
                  {selectedForQuickActions.deliveryDate
                    .toDate()
                    .toLocaleDateString()}
                </div>
              )}
            </div>

            <div style={{ marginBottom: 24 }}>
              <h4 style={{ marginBottom: 12, color: '#374151' }}>
                اختر طريقة التسليم:
              </h4>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                {/* FULL CASH */}
                <button
                  onClick={() => deliverCash(selectedForQuickActions)}
                  style={{
                    padding: '14px 16px',
                    background: '#059669',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '15px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span>💰</span>
                  <span>دفع كامل (كاش)</span>
                </button>

                {/* PARTIAL PAYMENT */}
                <button
                  onClick={() => {
                    const amountStr = prompt(
                      `أدخل المبلغ المدفوع (الإجمالي: ${selectedForQuickActions.total} JD)`
                    );
                    if (!amountStr) return;

                    const amount = Number(amountStr);
                    if (
                      isNaN(amount) ||
                      amount <= 0 ||
                      amount > selectedForQuickActions.total
                    ) {
                      alert('المبلغ غير صالح');
                      return;
                    }

                    const method = prompt(
                      'طريقة الدفع: CASH / VISA / CLIQ',
                      'CASH'
                    ) as PaymentMethod;

                    if (!['CASH', 'VISA', 'CLIQ'].includes(method)) {
                      alert('طريقة الدفع غير صالحة');
                      return;
                    }

                    deliverPartial(selectedForQuickActions, amount, method);
                  }}
                  style={{
                    padding: '14px 16px',
                    background: '#f59e0b',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '15px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span>🧾</span>
                  <span>دفع جزئي</span>
                </button>

                {/* DEBT */}
                <button
                  onClick={() => deliverUnpaid(selectedForQuickActions)}
                  style={{
                    padding: '14px 16px',
                    background: '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '15px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span>📒</span>
                  <span>ترحيل على ذمة (بدون دفع)</span>
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => {
                  if (selectedForQuickActions.customerPhone) {
                    openWhatsApp(selectedForQuickActions);
                  }
                }}
                style={{
                  flex: 1,
                  padding: 14,
                  background: '#25D366',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <span>📲</span>
                <span>إرسال واتساب</span>
              </button>
              <button
                onClick={() => setShowQuickActionsModal(false)}
                style={{
                  flex: 1,
                  padding: 14,
                  background: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '15px',
                }}
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
