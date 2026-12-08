import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, Download, MousePointerClick, Phone } from 'lucide-react';
import Pagination from '../components/Pagination';
import SearchFilter from '../components/SearchFilter';
import { listProviderClicks } from '../services/providerClickApi';
import { exportToCsv } from '../utils/csvUtils';

const CLICK_EXPORT_COLUMNS = [
  { key: 'providerName', label: 'Provider Name' },
  { key: 'specialty', label: 'Specialty' },
  { key: 'location', label: 'Location' },
  { key: 'phone', label: 'Phone' },
  {
    key: 'buttonType',
    label: 'Button Clicked',
    format: (r) => (r.buttonType === 'call' ? 'Call' : 'Book Appointment'),
  },
  { key: 'pagePath', label: 'Source Page' },
  {
    key: 'createdAt',
    label: 'Clicked At',
    format: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : ''),
  },
];

export default function ProviderClicks() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ totalClicks: 0, bookClicks: 0, callClicks: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [buttonType, setButtonType] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listProviderClicks({ page, limit: 20, search, buttonType });
      setItems(res.items || []);
      setSummary(res.summary || { totalClicks: 0, bookClicks: 0, callClicks: 0 });
      setPagination(res.pagination || { page: 1, limit: 20, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load provider clicks.');
    } finally {
      setLoading(false);
    }
  }, [page, search, buttonType]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    setError('');
    try {
      const res = await listProviderClicks({ page: 1, limit: 1000, search, buttonType });
      exportToCsv('provider-clicks', CLICK_EXPORT_COLUMNS, res.items || items);
    } catch (err) {
      setError(err.message || 'Failed to export clicks.');
    }
  };

  const startIndex = ((pagination.page || 1) - 1) * (pagination.limit || 20);

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Provider Click Tracking</h1>
          <p className="admin-page-subtitle">
            Track user clicks on Book Appointment and Call buttons across provider cards.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-outline"
          onClick={handleExport}
        >
          <Download size={16} aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-stats-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-blue">
            <MousePointerClick size={20} />
          </div>
          <div>
            <div className="admin-stat-label">Total Clicks</div>
            <div className="admin-stat-value">{summary.totalClicks}</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-green">
            <CalendarCheck size={20} />
          </div>
          <div>
            <div className="admin-stat-label">Book Appointment</div>
            <div className="admin-stat-value">{summary.bookClicks}</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-amber">
            <Phone size={20} />
          </div>
          <div>
            <div className="admin-stat-label">Call Button</div>
            <div className="admin-stat-value">{summary.callClicks}</div>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-tabs" role="tablist" style={{ marginBottom: '1rem' }}>
          {[
            { key: 'all', label: 'All Clicks' },
            { key: 'book_appointment', label: 'Book Appointment' },
            { key: 'call', label: 'Call Button' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`admin-tab ${buttonType === tab.key ? 'active' : ''}`}
              onClick={() => {
                setButtonType(tab.key);
                setPage(1);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <SearchFilter
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search provider, specialty, location, or page..."
        />

        {loading ? (
          <div className="admin-skeleton" />
        ) : items.length === 0 ? (
          <div className="admin-empty">No provider button clicks recorded yet.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: 64 }}>S.No.</th>
                  <th>Provider</th>
                  <th>Specialty &amp; Location</th>
                  <th>Button Clicked</th>
                  <th>Source Page</th>
                  <th>Date &amp; Time</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item._id}>
                    <td>{startIndex + idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.providerName}</div>
                      {item.phone && (
                        <div className="admin-muted" style={{ fontSize: 13 }}>
                          {item.phone}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{item.specialty || '—'}</div>
                      <div className="admin-muted" style={{ fontSize: 13 }}>
                        {item.location || '—'}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.buttonType === 'call'
                            ? 'admin-badge-info'
                            : 'admin-badge-success'
                        }`}
                      >
                        {item.buttonType === 'call' ? 'Call Button' : 'Book Appointment'}
                      </span>
                    </td>
                    <td>
                      <code>{item.pagePath || '/'}</code>
                    </td>
                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page || 1}
          totalPages={pagination.totalPages || 1}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
