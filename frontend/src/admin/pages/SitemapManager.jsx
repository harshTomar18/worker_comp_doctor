import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Plus, RefreshCw, Trash2 } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  deleteSitemapEntry,
  getPublicSitemapUrl,
  listSitemapEntries,
  updateSitemapEntry,
  upsertSitemapEntry,
} from '../services/sitemapApi';
import { exportToCsv } from '../utils/csvUtils';

const SITEMAP_EXPORT_COLUMNS = [
  { key: 'path', label: 'Path' },
  { key: 'label', label: 'Label' },
  { key: 'source', label: 'Source' },
  { key: 'priority', label: 'Priority' },
  { key: 'changefreq', label: 'Change Frequency' },
  { key: 'isActive', label: 'Active' },
  { key: 'lastmod', label: 'Last Modified' },
];

const SOURCE_TABS = [
  { key: 'all', label: 'All URLs' },
  { key: 'core', label: 'Core Pages' },
  { key: 'location', label: 'Location Pages' },
  { key: 'blog', label: 'Blogs' },
  { key: 'category', label: 'Categories' },
  { key: 'custom', label: 'Custom URLs' },
];

const FREQ_OPTIONS = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'];
const PRIORITY_OPTIONS = [1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.3];

export default function SitemapManager() {
  const [entries, setEntries] = useState([]);
  const [siteUrl, setSiteUrl] = useState('https://workerscompdoctorsnearme.com');
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newPath, setNewPath] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newFreq, setNewFreq] = useState('weekly');
  const [newPriority, setNewPriority] = useState(0.8);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listSitemapEntries();
      setEntries(res.data || []);
      if (res.siteUrl) setSiteUrl(res.siteUrl);
    } catch (err) {
      setError(err.message || 'Failed to load sitemap URLs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      const matchesTab = activeTab === 'all' || item.source === activeTab;
      const matchesQuery =
        !q ||
        item.path.toLowerCase().includes(q) ||
        (item.label || '').toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [entries, activeTab, search]);

  const handleAddCustom = async (e) => {
    e.preventDefault();
    if (!newPath.trim()) return;
    setSaving(true);
    setError('');
    try {
      await upsertSitemapEntry({
        path: newPath.trim(),
        label: newLabel.trim() || newPath.trim(),
        source: 'custom',
        changefreq: newFreq,
        priority: Number(newPriority),
        isActive: true,
      });
      setNewPath('');
      setNewLabel('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateField = async (item, patch) => {
    setError('');
    try {
      if (item._id) {
        await updateSitemapEntry(item._id, patch);
      } else {
        await upsertSitemapEntry({
          path: item.path,
          source: item.source,
          label: item.label,
          changefreq: item.changefreq,
          priority: item.priority,
          isActive: item.isActive,
          ...patch,
        });
      }
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) {
      setDeleteTarget(null);
      return;
    }
    try {
      await deleteSitemapEntry(deleteTarget._id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    }
  };

  const sitemapUrl = getPublicSitemapUrl();

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Dynamic Sitemap &amp; URL Manager</h1>
          <p className="admin-page-subtitle">
            Every public URL from Location Pages, Blogs, Categories, Core Pages, and Custom URLs feeds <code>/sitemap.xml</code> dynamically.
          </p>
        </div>
        <div className="admin-filter-group">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => exportToCsv('sitemap-urls', SITEMAP_EXPORT_COLUMNS, filtered)}
          >
            <Download size={15} aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={load}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Refresh
          </button>
          <a
            href={sitemapUrl}
            target="_blank"
            rel="noreferrer"
            className="admin-btn admin-btn-primary"
          >
            <ExternalLink size={15} aria-hidden="true" />
            View Live sitemap.xml
          </a>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      {/* Add Custom URL */}
      <div className="admin-card">
        <h2 className="admin-card-title mb-3">Add Custom URL to Sitemap</h2>
        <form className="admin-toolbar" onSubmit={handleAddCustom}>
          <div className="admin-filter-group" style={{ flex: 1 }}>
            <input
              type="text"
              className="admin-input"
              placeholder="/custom-landing-page/"
              value={newPath}
              onChange={(e) => setNewPath(e.target.value)}
              required
            />
            <input
              type="text"
              className="admin-input"
              placeholder="Label (optional)"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
            />
            <select
              className="admin-select"
              value={newFreq}
              onChange={(e) => setNewFreq(e.target.value)}
            >
              {FREQ_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <select
              className="admin-select"
              value={newPriority}
              onChange={(e) => setNewPriority(Number(e.target.value))}
            >
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  Priority {p.toFixed(1)}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            <Plus size={15} aria-hidden="true" />
            {saving ? 'Adding...' : 'Add URL'}
          </button>
        </form>
      </div>

      {/* URL List */}
      <div className="admin-card">
        <div className="admin-tabs" role="tablist" aria-label="Sitemap URL sources">
          {SOURCE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`admin-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="admin-toolbar">
          <input
            type="search"
            className="admin-input"
            style={{ maxWidth: 340 }}
            placeholder="Search URL path or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="admin-page-subtitle">
            Showing {filtered.length} of {entries.length} URLs ({entries.filter((e) => e.isActive).length} active in XML)
          </span>
        </div>

        {loading ? (
          <div className="admin-skeleton" />
        ) : filtered.length === 0 ? (
          <div className="admin-empty">No URLs match your filter.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>URL Path</th>
                  <th>Source</th>
                  <th>Change Freq</th>
                  <th>Priority</th>
                  <th>Sitemap Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => (
                  <tr key={item.path}>
                    <td>{idx + 1}</td>
                    <td>
                      <div>
                        <strong>{item.path}</strong>
                      </div>
                      <div className="admin-page-subtitle">
                        {item.label} · {siteUrl.replace(/\/+$/, '')}{item.path}
                      </div>
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-neutral">
                        {item.source}
                      </span>
                    </td>
                    <td>
                      <select
                        className="admin-select"
                        value={item.changefreq}
                        onChange={(e) =>
                          handleUpdateField(item, { changefreq: e.target.value })
                        }
                      >
                        {FREQ_OPTIONS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        className="admin-select"
                        value={Number(item.priority).toFixed(1)}
                        onChange={(e) =>
                          handleUpdateField(item, {
                            priority: Number(e.target.value),
                          })
                        }
                      >
                        {PRIORITY_OPTIONS.map((p) => (
                          <option key={p} value={p.toFixed(1)}>
                            {p.toFixed(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`admin-badge ${
                          item.isActive ? 'admin-badge-success' : 'admin-badge-neutral'
                        }`}
                        onClick={() =>
                          handleUpdateField(item, { isActive: !item.isActive })
                        }
                      >
                        {item.isActive ? 'Included' : 'Excluded'}
                      </button>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <a
                          href={item.path}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          title="Open URL"
                        >
                          <ExternalLink size={14} />
                        </a>
                        {item._id && (
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            title={
                              item.isCustom
                                ? 'Delete custom URL'
                                : 'Reset override to default'
                            }
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.isCustom ? 'Delete Custom URL' : 'Reset Sitemap Override'}
        message={
          deleteTarget?.isCustom
            ? `Delete "${deleteTarget?.path}" from sitemap?`
            : `Reset "${deleteTarget?.path}" back to automatic defaults?`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
