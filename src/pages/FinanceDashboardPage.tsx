import { useEffect, useMemo, useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import {
  getAllInvoices,
  getInvoicesByDateRange,
  getInvoicesByPaymentMethod,
  Invoice,
  PaymentMethod,
  InvoiceStatus,
} from '../services/invoicesService';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import Layout from '../components/Layout';

const COLORS = [
  '#16a34a',
  '#2563eb',
  '#7c3aed',
  '#dc2626',
  '#f59e0b',
  '#10b981',
];

export default function FinanceDashboardPage() {
  const [activeView, setActiveView] = useState<'dashboard' | 'reports'>(
    'dashboard'
  );
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [todayInvoices, setTodayInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);

  // Report filters
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [selectedStatus, setSelectedStatus] = useState<InvoiceStatus | 'ALL'>(
    'ALL'
  );

  /* ===============================
     Load all data
  =============================== */
  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    setLoading(true);
    try {
      // Load all invoices
      const allInvoices = await getAllInvoices();
      setInvoices(allInvoices);
      setFilteredInvoices(allInvoices);

      // Load today's invoices
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const todaysData = await getInvoicesByDateRange(start, end);
      setTodayInvoices(todaysData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  /* ===============================
     Dashboard Calculations
  =============================== */
  const todayStats = useMemo(
    () => ({
      totalInvoices: todayInvoices.length,
      totalSales: todayInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0),
      collected: todayInvoices.reduce(
        (sum, inv) => sum + (inv.paidAmount || 0),
        0
      ),
      remaining: todayInvoices.reduce(
        (sum, inv) => sum + (inv.remainingAmount || 0),
        0
      ),
    }),
    [todayInvoices]
  );

  const overallStats = useMemo(
    () => ({
      totalInvoices: invoices.length,
      totalSales: invoices.reduce((sum, inv) => sum + (inv.total || 0), 0),
      collected: invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0),
      totalDebts: invoices.reduce(
        (sum, inv) => sum + (inv.remainingAmount || 0),
        0
      ),
    }),
    [invoices]
  );

  /* ===============================
     Dashboard Charts Data
  =============================== */
  const paymentStats = useMemo(() => {
    const methods = ['CASH', 'VISA', 'CLIQ'];
    return methods
      .map((method) => ({
        name: method,
        value: invoices
          .filter((inv) => inv.paymentMethod === method)
          .reduce((sum, inv) => sum + (inv.total || 0), 0),
        count: invoices.filter((inv) => inv.paymentMethod === method).length,
      }))
      .filter((stat) => stat.value > 0);
  }, [invoices]);

  const workflowStats = useMemo(() => {
    const statuses = ['NEW', 'WASHING', 'READY', 'DELIVERED'];
    return statuses.map((status) => ({
      name: status,
      count: invoices.filter((inv) => inv.status === status).length,
      amount: invoices
        .filter((inv) => inv.status === status)
        .reduce((sum, inv) => sum + (inv.total || 0), 0),
    }));
  }, [invoices]);

  /* ===============================
     Reports Functions
  =============================== */
  async function loadByDateRange() {
    if (!fromDate || !toDate) {
      alert('يرجى تحديد تاريخ البدء والانتهاء');
      return;
    }

    setReportLoading(true);
    try {
      const data = await getInvoicesByDateRange(
        new Date(fromDate),
        new Date(toDate)
      );
      setFilteredInvoices(data);
    } catch (error) {
      console.error('Error loading reports:', error);
      alert('حدث خطأ في تحميل البيانات');
    } finally {
      setReportLoading(false);
    }
  }

  async function loadByPaymentMethod() {
    setReportLoading(true);
    try {
      const data = await getInvoicesByPaymentMethod(paymentMethod);
      setFilteredInvoices(data);
    } catch (error) {
      console.error('Error loading reports:', error);
      alert('حدث خطأ في تحميل البيانات');
    } finally {
      setReportLoading(false);
    }
  }

  function filterByStatus() {
    if (selectedStatus === 'ALL') {
      setFilteredInvoices(invoices);
    } else {
      const filtered = invoices.filter((inv) => inv.status === selectedStatus);
      setFilteredInvoices(filtered);
    }
  }

  function resetFilters() {
    setFromDate('');
    setToDate('');
    setSelectedStatus('ALL');
    setFilteredInvoices(invoices);
  }

  /* ===============================
     Reports Calculations
  =============================== */
  const reportStats = useMemo(
    () => ({
      total: filteredInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0),
      paid: filteredInvoices.reduce(
        (sum, inv) => sum + (inv.paidAmount || 0),
        0
      ),
      remaining: filteredInvoices.reduce(
        (sum, inv) => sum + (inv.remainingAmount || 0),
        0
      ),
      count: filteredInvoices.length,
    }),
    [filteredInvoices]
  );

  const dailyTrend = useMemo(() => {
    const trends: { [key: string]: { total: number; count: number } } = {};

    filteredInvoices.forEach((inv) => {
      if (inv.createdAt) {
        const dateStr = inv.createdAt.toDate().toLocaleDateString('ar-EG');
        if (!trends[dateStr]) {
          trends[dateStr] = { total: 0, count: 0 };
        }
        trends[dateStr].total += inv.total || 0;
        trends[dateStr].count += 1;
      }
    });

    return Object.entries(trends)
      .map(([date, data]) => ({
        date,
        total: data.total,
        count: data.count,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7); // Last 7 days
  }, [filteredInvoices]);

  /* ===============================
     Export Functions
  =============================== */
  function exportToCSV() {
    const headers = [
      'رقم الفاتورة',
      'العميل',
      'الإجمالي',
      'المدفوع',
      'المتبقي',
      'طريقة الدفع',
      'الحالة',
      'التاريخ',
    ];
    const csvData = filteredInvoices.map((inv) => [
      inv.invoiceNo,
      inv.customerName,
      inv.total,
      inv.paidAmount || 0,
      inv.remainingAmount || 0,
      inv.paymentMethod,
      inv.status,
      inv.createdAt?.toDate().toLocaleDateString('ar-EG'),
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `التقارير_${new Date().toISOString().split('T')[0]}.csv`
    );
    link.click();
  }

  return (
    <Layout>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          paddingBottom: '16px',
          borderBottom: '2px solid #e2e8f0',
        }}
      >
        <h1 style={{ margin: 0, color: '#1e293b', fontSize: '28px' }}>
          {activeView === 'dashboard'
            ? '📊 لوحة التحكم المالية'
            : '📈 التقارير المالية'}
        </h1>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            background: '#fff',
            borderRadius: '12px',
            padding: '4px',
            border: '1px solid #e2e8f0',
          }}
        >
          <button
            style={{
              padding: '10px 20px',
              border: 'none',
              background:
                activeView === 'dashboard' ? '#2563eb' : 'transparent',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              color: activeView === 'dashboard' ? 'white' : 'inherit',
              transition: 'all 0.2s',
            }}
            onClick={() => setActiveView('dashboard')}
          >
            📊 لوحة التحكم
          </button>
          <button
            style={{
              padding: '10px 20px',
              border: 'none',
              background: activeView === 'reports' ? '#2563eb' : 'transparent',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              color: activeView === 'reports' ? 'white' : 'inherit',
              transition: 'all 0.2s',
            }}
            onClick={() => setActiveView('reports')}
          >
            📈 التقارير
          </button>
        </div>
      </div>

      {loading && <p>⏳ تحميل البيانات...</p>}

      {/* Dashboard View */}
      {!loading && activeView === 'dashboard' && (
        <>
          {/* Stats Summary */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              marginBottom: '32px',
            }}
          >
            <Card
              title="🧾 عدد الفواتير اليوم"
              value={todayStats.totalInvoices}
              danger={false}
            />
            <Card
              title="💰 إجمالي المبيعات اليوم"
              value={`${todayStats.totalSales} JD`}
              danger={false}
            />
            <Card
              title="✅ المقبوض اليوم"
              value={`${todayStats.collected} JD`}
              danger={false}
            />
            <Card
              title="🔴 الذمم اليوم"
              value={`${todayStats.remaining} JD`}
              danger={true}
            />
          </div>

          {/* Overall Stats */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              marginBottom: '32px',
            }}
          >
            <StatCard
              title="إجمالي المبيعات"
              value={`${overallStats.totalSales} JD`}
              subtitle={`${overallStats.totalInvoices} فاتورة`}
              trend="total"
            />
            <StatCard
              title="إجمالي المقبوض"
              value={`${overallStats.collected} JD`}
              subtitle="المبالغ المدفوعة"
              trend="up"
            />
            <StatCard
              title="إجمالي الذمم"
              value={`${overallStats.totalDebts} JD`}
              subtitle="المبالغ المتبقية"
              trend="warning"
            />
            <StatCard
              title="معدل التحصيل"
              value={`${
                overallStats.totalSales > 0
                  ? Math.round(
                      (overallStats.collected / overallStats.totalSales) * 100
                    )
                  : 0
              }%`}
              subtitle="نسبة المقبوض للإجمالي"
              trend={
                overallStats.totalSales > 0
                  ? overallStats.collected / overallStats.totalSales >= 0.7
                    ? 'up'
                    : 'down'
                  : 'total'
              }
            />
          </div>

          {/* Charts Section */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
              gap: '24px',
              marginBottom: '32px',
            }}
          >
            <ChartCard title="توزيع طرق الدفع">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={paymentStats}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {paymentStats.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} JD`, 'القيمة']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="حالات سير العمل">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={workflowStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === 'count') return [value, 'العدد'];
                      if (name === 'amount') return [`${value} JD`, 'القيمة'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Bar dataKey="count" name="عدد الفواتير" fill="#2563eb" />
                  <Bar dataKey="amount" name="القيمة (دينار)" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Quick Lists */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '24px',
            }}
          >
            <ListCard
              title="📋 فواتير اليوم"
              items={todayInvoices}
              emptyMessage="لا توجد فواتير اليوم"
              renderItem={(inv) => (
                <div
                  style={{
                    border: '1px solid #e5e7eb',
                    padding: '12px',
                    borderRadius: '8px',
                    background: '#f9fafb',
                    marginBottom: '8px',
                  }}
                >
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <strong>{inv.invoiceNo}</strong>
                    <span>{inv.total} JD</span>
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      marginTop: '4px',
                    }}
                  >
                    {inv.customerName} | {inv.paymentMethod} | {inv.status}
                  </div>
                </div>
              )}
            />

            <ListCard
              title="📦 فواتير جاهزة للتسليم"
              items={invoices
                .filter((inv) => inv.status === 'READY')
                .slice(0, 5)}
              emptyMessage="لا توجد فواتير جاهزة للتسليم"
              renderItem={(inv) => (
                <ListItem
                  primary={`${inv.invoiceNo} - ${inv.customerName}`}
                  secondary={`${inv.total} JD`}
                  action={<WhatsAppButton phone={inv.customerPhone} />}
                />
              )}
            />

            <ListCard
              title="⚠️ فواتير متأخرة"
              items={invoices
                .filter(
                  (inv) =>
                    inv.deliveryDate &&
                    inv.deliveryDate.toDate() < new Date() &&
                    inv.status !== 'DELIVERED'
                )
                .slice(0, 5)}
              emptyMessage="لا توجد فواتير متأخرة"
              renderItem={(inv) => (
                <ListItem
                  primary={`${inv.invoiceNo} - ${inv.customerName}`}
                  secondary={`${inv.remainingAmount} JD`}
                  action={<WhatsAppButton phone={inv.customerPhone} />}
                />
              )}
            />
          </div>
        </>
      )}

      {/* Reports View */}
      {!loading && activeView === 'reports' && (
        <div>
          {/* Filters */}
          <div
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px',
              border: '1px solid #e2e8f0',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '20px',
                color: '#1e293b',
              }}
            >
              <span>🔍</span>
              <h3 style={{ margin: 0 }}>فلترة التقارير</h3>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
                marginBottom: '24px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <label
                  style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#475569',
                  }}
                >
                  الفترة الزمنية
                </label>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    placeholder="من تاريخ"
                    style={{
                      padding: '10px 12px',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      fontSize: '14px',
                      flex: 1,
                    }}
                  />
                  <span style={{ color: '#64748b', fontSize: '14px' }}>
                    إلى
                  </span>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    placeholder="إلى تاريخ"
                    style={{
                      padding: '10px 12px',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      fontSize: '14px',
                      flex: 1,
                    }}
                  />
                </div>
                <button
                  style={{
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'background 0.2s',
                  }}
                  onClick={loadByDateRange}
                  disabled={reportLoading}
                >
                  <span>📅</span>
                  بحث حسب التاريخ
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <label
                  style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#475569',
                  }}
                >
                  طريقة الدفع
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  style={{
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                >
                  <option value="CASH">كاش</option>
                  <option value="VISA">فيزا</option>
                  <option value="CLIQ">CliQ</option>
                </select>
                <button
                  style={{
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'background 0.2s',
                  }}
                  onClick={loadByPaymentMethod}
                  disabled={reportLoading}
                >
                  <span>💳</span>
                  بحث حسب الدفع
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <label
                  style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#475569',
                  }}
                >
                  حالة الفاتورة
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) =>
                    setSelectedStatus(e.target.value as InvoiceStatus | 'ALL')
                  }
                  style={{
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                >
                  <option value="ALL">الكل</option>
                  <option value="NEW">جديدة</option>
                  <option value="WASHING">قيد الغسيل</option>
                  <option value="READY">جاهزة</option>
                  <option value="DELIVERED">تم التسليم</option>
                </select>
                <button
                  style={{
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'background 0.2s',
                  }}
                  onClick={filterByStatus}
                  disabled={reportLoading}
                >
                  بحث حسب الحالة
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                paddingTop: '20px',
                borderTop: '1px solid #e2e8f0',
              }}
            >
              <button
                style={{
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
                onClick={resetFilters}
                disabled={reportLoading}
              >
                <span>🔄</span>
                إعادة تعيين
              </button>
              <button
                style={{
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
                onClick={exportToCSV}
                disabled={filteredInvoices.length === 0}
              >
                <span>📥</span>
                تصدير إلى CSV
              </button>
            </div>
          </div>

          {/* Reports Stats */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <Card
              title="🧾 عدد الفواتير"
              value={reportStats.count}
              danger={false}
            />
            <Card
              title="💰 الإجمالي"
              value={`${reportStats.total} JD`}
              danger={false}
            />
            <Card
              title="✅ المدفوع"
              value={`${reportStats.paid} JD`}
              danger={false}
            />
            <Card
              title="🔴 المتبقي"
              value={`${reportStats.remaining} JD`}
              danger={true}
            />
          </div>

          {/* Trend Chart */}
          {dailyTrend.length > 0 && (
            <div
              style={{
                background: 'white',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '24px',
                border: '1px solid #e2e8f0',
              }}
            >
              <h3
                style={{
                  marginTop: 0,
                  marginBottom: '20px',
                  color: '#1e293b',
                  fontSize: '18px',
                }}
              >
                اتجاه المبيعات (آخر 7 أيام)
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}`, '']} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="إجمالي المبيعات (دينار)"
                    stroke="#2563eb"
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    name="عدد الفواتير"
                    stroke="#16a34a"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Invoices Table */}
          <div
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              border: '1px solid #e2e8f0',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <h3 style={{ margin: 0 }}>تفاصيل الفواتير</h3>
              <span
                style={{
                  background: '#f1f5f9',
                  color: '#475569',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '500',
                }}
              >
                {filteredInvoices.length} فاتورة
              </span>
            </div>

            {reportLoading ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '40px',
                  color: '#64748b',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid #e2e8f0',
                    borderTopColor: '#2563eb',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }}
                ></div>
                جاري تحميل البيانات...
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#94a3b8',
                }}
              >
                <p>لا توجد فواتير مطابقة للبحث</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        رقم الفاتورة
                      </th>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        العميل
                      </th>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        الإجمالي
                      </th>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        المدفوع
                      </th>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        المتبقي
                      </th>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        طريقة الدفع
                      </th>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        الحالة
                      </th>
                      <th
                        style={{
                          background: '#f8fafc',
                          padding: '12px 16px',
                          textAlign: 'right',
                          color: '#475569',
                          fontWeight: '500',
                          fontSize: '14px',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        التاريخ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((inv) => (
                      <tr
                        key={inv.id}
                        style={{ '&:hover': { background: '#f8fafc' } }}
                      >
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                          }}
                        >
                          <strong>{inv.invoiceNo}</strong>
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                          }}
                        >
                          <div>{inv.customerName}</div>
                          {inv.customerPhone && (
                            <small
                              style={{
                                display: 'block',
                                color: '#64748b',
                                fontSize: '12px',
                                marginTop: '2px',
                              }}
                            >
                              {inv.customerPhone}
                            </small>
                          )}
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                            fontWeight: '600',
                          }}
                        >
                          {inv.total} JD
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                            fontWeight: '600',
                            color: '#16a34a',
                          }}
                        >
                          {inv.paidAmount || 0} JD
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                            fontWeight: '600',
                            color: '#dc2626',
                          }}
                        >
                          {inv.remainingAmount || 0} JD
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                          }}
                        >
                          {inv.paymentMethod}
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                          }}
                        >
                          {inv.status}
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            borderBottom: '1px solid #f1f5f9',
                          }}
                        >
                          {inv.createdAt?.toDate().toLocaleDateString('ar-EG')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}

/* ===============================
   Components
================================ */

function Card({
  title,
  value,
  danger,
}: {
  title: string;
  value: string | number;
  danger?: boolean;
}) {
  return (
    <div
      style={{
        border: '1px solid #e5e7eb',
        padding: '20px',
        borderRadius: '12px',
        background: danger ? '#fef2f2' : '#f9fafb',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
        {title}
      </div>
      <div
        style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: danger ? '#dc2626' : '#1f2937',
        }}
      >
        {value}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  trend,
  variant = 'dashboard',
}: {
  title: string;
  value: any;
  subtitle?: string;
  trend?: 'up' | 'down' | 'today' | 'warning' | 'total';
  variant?: 'dashboard' | 'reports';
}) {
  const getTrendStyle = () => {
    switch (trend) {
      case 'up':
        return { background: '#dcfce7', color: '#16a34a' };
      case 'down':
        return { background: '#fee2e2', color: '#dc2626' };
      case 'today':
        return { background: '#dbeafe', color: '#2563eb' };
      case 'warning':
        return { background: '#fef3c7', color: '#d97706' };
      case 'total':
        return { background: '#f3e8ff', color: '#7c3aed' };
      default:
        return { background: '#e2e8f0', color: '#475569' };
    }
  };

  const trendText = () => {
    switch (trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      case 'today':
        return 'اليوم';
      case 'warning':
        return '⚠️';
      case 'total':
        return '∑';
      default:
        return '';
    }
  };

  return (
    <div
      style={{
        background:
          variant === 'reports'
            ? 'linear-gradient(135deg, #f8fafc, #e2e8f0)'
            : 'white',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
        }}
      >
        <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>
          {title}
        </div>
        {trend && (
          <div
            style={{
              fontSize: '12px',
              padding: '4px 8px',
              borderRadius: '20px',
              fontWeight: '600',
              ...getTrendStyle(),
            }}
          >
            {trendText()}
          </div>
        )}
      </div>
      <div
        style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '4px',
        }}
      >
        {value}
      </div>
      {subtitle && (
        <div style={{ fontSize: '12px', color: '#9ca3af' }}>{subtitle}</div>
      )}
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid #e5e7eb',
      }}
    >
      <h3
        style={{
          marginTop: 0,
          marginBottom: '20px',
          color: '#1f2937',
          fontSize: '18px',
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function ListCard({
  title,
  items,
  emptyMessage,
  renderItem,
}: {
  title: string;
  items: any[];
  emptyMessage: string;
  renderItem: (item: any) => React.ReactNode;
}) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid #e5e7eb',
      }}
    >
      <h3
        style={{
          marginTop: 0,
          marginBottom: '16px',
          color: '#1f2937',
          fontSize: '18px',
        }}
      >
        {title}
      </h3>
      {items.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '20px',
            color: '#9ca3af',
            fontSize: '14px',
          }}
        >
          {emptyMessage}
        </div>
      ) : (
        <div>
          {items.map((item, index) => (
            <div key={index}>{renderItem(item)}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function ListItem({
  primary,
  secondary,
  action,
}: {
  primary: React.ReactNode;
  secondary: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px',
        borderBottom: '1px solid #f3f4f6',
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: '500', color: '#1f2937' }}>{primary}</div>
        <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '2px' }}>
          {secondary}
        </div>
      </div>
      {action && <div style={{ marginLeft: '12px' }}>{action}</div>}
    </div>
  );
}

function WhatsAppButton({ phone }: { phone?: string }) {
  if (!phone) return null;

  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        backgroundColor: '#25D366',
        color: 'white',
        padding: '6px 12px',
        borderRadius: '6px',
        textDecoration: 'none',
        fontSize: '14px',
      }}
    >
      📱 واتساب
    </a>
  );
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
if (typeof document !== 'undefined') {
  document.head.appendChild(style);
}
