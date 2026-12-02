import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  FileText,
  HelpCircle,
  MapPin,
  Plus,
  Stethoscope,
} from 'lucide-react';
import AdminStatsCard from '../components/AdminStatsCard';
import { fetchDashboardStats } from '../services/adminApi';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="admin-stats-grid">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="admin-card">
            <div className="admin-skeleton" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="admin-alert admin-alert-error">{error}</div>;
  }

  const c = data?.counts || {};
  const totalAppts = Math.max(1, c.totalAppointments || 0);
  const maxMonthly = Math.max(
    1,
    ...(data?.monthlyAppointments || []).map((m) => m.count)
  );

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="admin-page-subtitle">
            Live database metrics across providers, appointments, blogs, locations, and FAQs.
          </p>
        </div>
        <div className="admin-quick-actions">
          <Link to="/admin/providers/new" className="admin-btn admin-btn-primary">
            <Plus size={16} aria-hidden="true" />
            Add Provider
          </Link>
          <Link to="/admin/blogs/new" className="admin-btn admin-btn-blue">
            <Plus size={16} aria-hidden="true" />
            Create Blog
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="admin-stats-grid">
        <AdminStatsCard
          label="Total Providers"
          value={c.totalProviders ?? 0}
          subtitle={`${c.activeProviders ?? 0} Active · ${c.inactiveProviders ?? 0} Inactive`}
          icon={Stethoscope}
        />
        <AdminStatsCard
          label="Total Appointments"
          value={c.totalAppointments ?? 0}
          subtitle={`${c.pendingAppointments ?? 0} Pending · ${c.confirmedAppointments ?? 0} Confirmed · ${c.completedAppointments ?? 0} Completed`}
          icon={CalendarCheck}
        />
        <AdminStatsCard
          label="Total Blogs"
          value={c.totalBlogs ?? 0}
          subtitle={`${c.publishedBlogs ?? 0} Published · ${c.draftBlogs ?? 0} Draft`}
          icon={FileText}
        />
        <AdminStatsCard
          label="Locations & FAQs"
          value={`${c.totalLocations ?? 0} / ${c.totalFaqs ?? 0}`}
          subtitle="Active Locations & FAQ Entries"
          icon={MapPin}
        />
      </div>

      {/* Charts / Distribution */}
      <div className="admin-dashboard-grid">
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Appointment Status Distribution</h2>
          </div>
          <div className="admin-bar-list">
            {(data?.statusDistribution || []).map((item) => (
              <div key={item.label} className="admin-bar-row">
                <div className="admin-bar-meta">
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </div>
                <div className="admin-bar-track">
                  <div
                    className="admin-bar-fill"
                    style={{ width: `${Math.round((item.value / totalAppts) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Monthly Appointment Statistics</h2>
          </div>
          {(data?.monthlyAppointments || []).length === 0 ? (
            <div className="admin-empty">No appointment records yet.</div>
          ) : (
            <div className="admin-bar-list">
              {data.monthlyAppointments.map((m) => (
                <div key={m.month} className="admin-bar-row">
                  <div className="admin-bar-meta">
                    <span>{m.month}</span>
                    <span>{m.count}</span>
                  </div>
                  <div className="admin-bar-track">
                    <div
                      className="admin-bar-fill"
                      style={{ width: `${Math.round((m.count / maxMonthly) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Appointments & Providers */}
      <div className="admin-dashboard-grid">
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Recent Appointments</h2>
            <Link to="/admin/appointments" className="admin-btn admin-btn-outline admin-btn-sm">
              View All
            </Link>
          </div>
          {(data?.recentAppointments || []).length === 0 ? (
            <div className="admin-empty">No appointments found.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Phone</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentAppointments.map((a) => (
                    <tr key={a._id}>
                      <td>
                        <Link to={`/admin/appointments/${a._id}`}>
                          <strong>{a.name}</strong>
                        </Link>
                      </td>
                      <td>{a.phone}</td>
                      <td>
                        <span className="admin-badge admin-badge-info">{a.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Recently Added Providers</h2>
            <Link to="/admin/providers" className="admin-btn admin-btn-outline admin-btn-sm">
              View All
            </Link>
          </div>
          {(data?.recentProviders || []).length === 0 ? (
            <div className="admin-empty">No providers found.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Provider</th>
                    <th>Specialty</th>
                    <th>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentProviders.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <Link to={`/admin/providers/${p._id}/edit`}>
                          <strong>{p.name}</strong>
                        </Link>
                      </td>
                      <td>{p.specialty}</td>
                      <td>{p.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Blogs & Quick Actions */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Recently Published Blogs</h2>
          <div className="admin-quick-actions">
            <Link to="/admin/master-data" className="admin-btn admin-btn-outline admin-btn-sm">
              <MapPin size={14} aria-hidden="true" />
              Locations ({c.totalLocations ?? 0})
            </Link>
            <Link to="/admin/faqs" className="admin-btn admin-btn-outline admin-btn-sm">
              <HelpCircle size={14} aria-hidden="true" />
              FAQs ({c.totalFaqs ?? 0})
            </Link>
          </div>
        </div>
        {(data?.recentBlogs || []).length === 0 ? (
          <div className="admin-empty">No blogs found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Slug</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentBlogs.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <Link to={`/admin/blogs/${b._id}/edit`}>
                        <strong>{b.title}</strong>
                      </Link>
                    </td>
                    <td>/{b.slug}/</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          b.status === 'published'
                            ? 'admin-badge-success'
                            : 'admin-badge-warning'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
