import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './security/AuthContext';
import ProtectedRoute from './security/ProtectedRoute';
import Layout from './components/Layout';

/* ===== Pages ===== */
import LoginPage from './pages/LoginPage';
import POSPage from './pages/POSPage';
import WorkflowPage from './pages/WorkflowPage';
import DeliveryManifestPage from './pages/DeliveryManifestPage';
import DriverShiftPage from './pages/DriverShiftPage';
import ExpensesPage from './pages/ExpensesPage';
import FinanceDashboardPage from './pages/FinanceDashboardPage';
import FinanceReportsPage from './pages/FinanceReportsPage';
import CustomerLedgerPage from './pages/CustomerLedgerPage';
import InvoiceArchivePage from './pages/InvoiceArchivePage';
import AuditLogPage from './pages/AuditLogPage';
import CashboxPage from './pages/CashboxPage'; // ✅ 14-9
import CashboxDailyReportPage from './pages/CashboxDailyReportPage';
import CashboxClosePage from './pages/CashboxClosePage';
import CashboxClosuresPage from './pages/CashboxClosuresPage';
import CashboxPrintPage from './pages/CashboxPrintPage';
import PaymentPage from './pages/PaymentPage';

/* ===== Root Redirect ===== */
function RootRedirect() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/dashboard" replace />;

  return <Navigate to="/pos" replace />;
}

/* ===== Unauthorized Page ===== */
function UnauthorizedPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#f5f6fa',
      }}
    >
      <div
        style={{
          background: '#fff',
          padding: 40,
          borderRadius: 12,
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          textAlign: 'center',
          maxWidth: 400,
        }}
      >
        <h1 style={{ fontSize: 48, marginBottom: 12 }}>403</h1>
        <h2>غير مصرح لك</h2>
        <p style={{ marginTop: 12, color: '#555' }}>
          ليس لديك صلاحية للوصول إلى هذه الصفحة
        </p>

        <Link to="/dashboard">
          <button
            style={{
              marginTop: 24,
              padding: '10px 20px',
              background: '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            العودة للصفحة الرئيسية
          </button>
        </Link>
      </div>
    </div>
  );
}

/* ===== Dashboard ===== */
function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === 'employee') {
    return <Navigate to="/pos" replace />;
  }

  const cards = [
    { to: '/pos', title: 'POS', icon: '🧾' },
    { to: '/workflow', title: 'سير العمل', icon: '📦' },
    { to: '/delivery', title: 'التوصيل', icon: '🚚' },
    { to: '/driver-shift', title: 'ورديات السائقين', icon: '👤' },
    { to: '/expenses', title: 'المصاريف', icon: '💸' },
    { to: '/cashbox', title: 'الصندوق', icon: '💰' }, // ✅ 14-9
    { to: '/finance', title: 'المالية', icon: '📊' },
    { to: '/finance-reports', title: 'التقارير', icon: '📈' },
    { to: '/crm', title: 'العملاء', icon: '👥' },
    { to: '/archive', title: 'الأرشيف', icon: '🗂️' },
    { to: '/audit', title: 'Audit Log', icon: '🛡️' },
    { to: '/cashbox-closures', title: 'سجل إقفالات الصندوق', icon: '📘' },
    { to: '/cashbox-close', title: 'إقفال الصندوق', icon: '🔐' },
    { to: '/cashbox-report', title: 'تقرير الصندوق', icon: '📊' },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>لوحة تحكم المدير</h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 16,
        }}
      >
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div
              style={{
                background: '#fff',
                padding: 20,
                borderRadius: 10,
                boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
              }}
            >
              <div style={{ fontSize: 28 }}>{c.icon}</div>
              <strong>{c.title}</strong>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ===== App ===== */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Root */}
          <Route path="/" element={<RootRedirect />} />

          {/* Unauthorized */}
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* POS */}
          <Route
            path="/pos"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <Layout>
                  <POSPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/payments"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <PaymentPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Workflow */}
          <Route
            path="/workflow"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <Layout>
                  <WorkflowPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          {/* ✅ إضافة المسار مع invoiceId */}
          <Route
            path="/workflow/:invoiceId"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <Layout>
                  <WorkflowPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Admin Only */}
          <Route
            path="/delivery"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <DeliveryManifestPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/cashbox-print"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CashboxPrintPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/driver-shift"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <DriverShiftPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/expenses"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <ExpensesPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* 💰 Cashbox */}
          <Route
            path="/cashbox"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <CashboxPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/cashbox-close"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <CashboxClosePage />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/finance"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <FinanceDashboardPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/finance-reports"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <FinanceReportsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/cashbox-closures"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <CashboxClosuresPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* CRM */}
          <Route
            path="/crm"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <CustomerLedgerPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/archive"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <InvoiceArchivePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/cashbox-report"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <CashboxDailyReportPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/audit"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AuditLogPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
