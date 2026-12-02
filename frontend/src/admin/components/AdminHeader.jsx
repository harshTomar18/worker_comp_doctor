import { Link } from 'react-router-dom';
import { ExternalLink, LogOut, Menu } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function AdminHeader({ onOpenMobile }) {
  const { admin, logout } = useAdminAuth();

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          type="button"
          className="admin-icon-btn admin-mobile-toggle"
          aria-label="Open admin menu"
          onClick={onOpenMobile}
        >
          <Menu size={20} />
        </button>
        <span className="admin-header-title">
          WorkersComp Doctor — Admin Panel
        </span>
      </div>

      <div className="admin-header-actions">
        <Link to="/" target="_blank" rel="noreferrer" className="admin-btn admin-btn-outline admin-btn-sm">
          <ExternalLink size={14} aria-hidden="true" />
          <span>View Site</span>
        </Link>
        <span className="admin-badge admin-badge-info">{admin?.role || 'admin'}</span>
        <button
          type="button"
          className="admin-btn admin-btn-outline admin-btn-sm"
          onClick={logout}
        >
          <LogOut size={14} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
