import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Network,
  Settings,
  ShieldPlus,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

const NAV_ITEMS = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    to: '/admin',
    end: true,
  },
  {
    key: 'providers',
    label: 'Providers',
    icon: Stethoscope,
    children: [
      { label: 'All Providers', to: '/admin/providers' },
      { label: 'Add Provider', to: '/admin/providers/new' },
      { label: 'Provider Clicks', to: '/admin/provider-clicks' },
    ],
  },
  {
    key: 'appointments',
    label: 'Appointments',
    icon: CalendarCheck,
    children: [
      { label: 'All Appointments', to: '/admin/appointments' },
      { label: 'Pending', to: '/admin/appointments?status=pending' },
      { label: 'Confirmed', to: '/admin/appointments?status=confirmed' },
      { label: 'Completed', to: '/admin/appointments?status=completed' },
      { label: 'Cancelled', to: '/admin/appointments?status=cancelled' },
    ],
  },
  {
    key: 'blogs',
    label: 'Blog Management',
    icon: FileText,
    children: [
      { label: 'All Blogs', to: '/admin/blogs' },
      { label: 'Create Blog', to: '/admin/blogs/new' },
      { label: 'Categories', to: '/admin/categories' },
    ],
  },
  {
    key: 'location-pages',
    label: 'Location Pages',
    icon: Globe,
    children: [
      { label: 'All Location Pages', to: '/admin/location-pages' },
      { label: 'Add Location Page', to: '/admin/location-pages/new' },
    ],
  },
  {
    key: 'faqs',
    label: 'FAQ Management',
    icon: HelpCircle,
    children: [
      { label: 'All FAQs', to: '/admin/faqs' },
      { label: 'Add FAQ', to: '/admin/faqs?action=new' },
    ],
  },
  {
    key: 'master',
    label: 'Master Data',
    icon: Database,
    to: '/admin/master-data',
  },
  {
    key: 'seo',
    label: 'SEO',
    icon: Network,
    children: [
      { label: 'Sitemap & URLs', to: '/admin/sitemap' },
      { label: '301 Redirects', to: '/admin/redirects' },
      { label: 'GTM & Tag Manager', to: '/admin/tags' },
      { label: 'Page Content', to: '/admin/page-content' },
    ],
  },
  {
    key: 'doctor-inquiries',
    label: 'Doctor Inquiries',
    icon: UserPlus,
    to: '/admin/doctor-inquiries',
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: Settings,
    to: '/admin/settings',
  },
];

export default function AdminSidebar({
  collapsed,
  onToggleCollapse,
  onCloseMobile,
}) {
  const { admin, logout } = useAdminAuth();
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState({
    providers: false,
    appointments: false,
    blogs: false,
    locations: false,
    faqs: false,
    seo: false,
  });

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const initials = (admin?.name || 'AD')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="admin-sidebar" aria-label="Admin Navigation">
      <div className="admin-sidebar-brand">
        <Link to="/admin" className="admin-sidebar-logo" onClick={onCloseMobile}>
          <ShieldPlus size={22} aria-hidden="true" />
          <span className="admin-nav-label">WorkersComp Admin</span>
        </Link>
        <button
          type="button"
          className="admin-icon-btn admin-desktop-collapse"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleCollapse}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="admin-sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          if (!item.children) {
            return (
              <NavLink
                key={item.key}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'active' : ''}`
                }
                onClick={onCloseMobile}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="admin-nav-label">{item.label}</span>
              </NavLink>
            );
          }

          const isOpen = openGroups[item.key];
          return (
            <div key={item.key}>
              <button
                type="button"
                className="admin-nav-group-btn"
                aria-expanded={isOpen}
                onClick={() => toggleGroup(item.key)}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="admin-nav-label">{item.label}</span>
                <ChevronDown
                  size={15}
                  className="admin-nav-chevron"
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="admin-sidebar-subnav">
                  {item.children.map((sub) => {
                    const currentFull = `${location.pathname}${location.search}`;
                    const active = currentFull === sub.to;
                    return (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        className={`admin-subnav-link ${active ? 'active' : ''}`}
                        onClick={onCloseMobile}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="admin-sidebar-footer">
        <div className="admin-profile-box">
          <span className="admin-avatar">{initials}</span>
          <div className="admin-profile-meta">
            <div className="admin-profile-name">{admin?.name || 'Admin'}</div>
            <div className="admin-profile-role">{admin?.role || 'admin'}</div>
          </div>
        </div>
        <button
          type="button"
          className="admin-nav-group-btn"
          onClick={logout}
        >
          <LogOut size={18} aria-hidden="true" />
          <span className="admin-nav-label">Logout</span>
        </button>
      </div>
    </aside>
  );
}
