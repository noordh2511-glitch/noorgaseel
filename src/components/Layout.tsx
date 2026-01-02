import Header from './Header';
import Sidebar from './Sidebar';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#f5f6fa' }}>
      {/* Top Header */}
      <Header />

      {/* Main Area */}
      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <Sidebar />

        {/* Page Content */}
        <div style={{ flex: 1, padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}
