import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import AdminHeader from '../components/AdminHeader';
import '../styles/index.css';

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const shellClasses = [
    'admin-root',
    'admin-shell',
    'notranslate',
    collapsed ? 'admin-shell-collapsed' : '',
    mobileOpen ? 'admin-shell-mobile-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={shellClasses}>
      <div
        className="admin-sidebar-backdrop"
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <AdminSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="admin-main">
        <AdminHeader onOpenMobile={() => setMobileOpen(true)} />
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
