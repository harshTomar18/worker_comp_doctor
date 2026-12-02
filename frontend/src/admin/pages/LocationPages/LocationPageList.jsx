import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Edit2, ExternalLink, Plus, Trash2 } from 'lucide-react';
import SearchFilter from '../../components/SearchFilter';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  deleteLocationPage,
  listLocationPages,
  updateLocationPage,
} from '../../services/locationPageApi';
import { listMasterItems } from '../../services/masterApi';
import { exportToCsv } from '../../utils/csvUtils';

const LOCATION_EXPORT_COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'slug', label: 'Slug' },
  { key: 'path', label: 'Path' },
  { key: 'status', label: 'Status' },
  { key: 'isActive', label: 'Active' },
  { key: 'seo', label: 'SEO Title', format: (r) => r.seo?.title || '' },
  { key: 'seo', label: 'SEO Description', format: (r) => r.seo?.description || '' },
];

const PAGE_LIMIT = 20;

export default function LocationPageList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [visibility, setVisibility] = useState('all');
  const [sort, setSort] = useState('latest');
  const [locationOptions, setLocationOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    listMasterItems('location')
      .then((res) =>
        setLocationOptions((res.data || []).filter((r) => r.isActive).map((r) => r.name))
      )
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listLocationPages({
        page,
        limit: PAGE_LIMIT,
        search,
        status,
        location: locationFilter,
        visibility,
        sort,
      });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load location pages.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status, locationFilter, visibility, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleStatus = async (item) => {
    const next = item.status === 'published' ? 'draft' : 'published';
    try {
      await updateLocationPage(item._id, { status: next });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteLocationPage(deleteTarget._id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    setError('');
    try {
      const res = await listLocationPages({
        page: 1,
        limit: 1000,
        search,
        status,
        location: locationFilter,
        visibility,
        sort,
      });
      exportToCsv('location-pages', LOCATION_EXPORT_COLUMNS, res.items || items);
    } catch (err) {
      setError(err.message || 'Failed to export location pages.');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Location Landing Pages</h1>
          <p className="admin-page-subtitle">
            Manage SEO, hero, content, FAQs, and internal links for borough landing pages.
          </p>
        </div>
        <div className="admin-filter-group">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={handleExport}
          >
            <Download size={16} aria-hidden="true" />
            Export CSV
          </button>
          <Link to="/admin/location-pages/new" className="admin-btn admin-btn-primary">
            <Plus size={16} aria-hidden="true" />
            Add Location Page
          </Link>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-card">
        <div className="admin-tabs" role="tablist" aria-label="Filter by status">
          {[
            { key: 'all', label: 'All Pages' },
            { key: 'published', label: 'Published' },
            { key: 'draft', label: 'Drafts' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={status === tab.key}
              className={`admin-tab ${status === tab.key ? 'active' : ''}`}
              onClick={() => {
                setStatus(tab.key);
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
          searchPlaceholder="Search borough, slug, or title..."
          filters={[
            {
              key: 'location',
              label: 'Location',
              value: locationFilter,
              onChange: (val) => {
                setLocationFilter(val);
                setPage(1);
              },
              options: [
                { value: 'all', label: 'All Locations' },
                ...locationOptions.map((loc) => ({ value: loc, label: loc })),
              ],
            },
            {
              key: 'visibility',
              label: 'Visibility',
              value: visibility,
              onChange: (val) => {
                setVisibility(val);
                setPage(1);
              },
              options: [
                { value: 'all', label: 'All Visibility' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
            {
              key: 'sort',
              label: 'Sort By',
              value: sort,
              onChange: (val) => {
                setSort(val);
                setPage(1);
              },
              options: [
                { value: 'latest', label: 'Latest First' },
                { value: 'oldest', label: 'Oldest First' },
                { value: 'name', label: 'Name (A–Z)' },
              ],
            },
          ]}
        />

        {loading ? (
          <div className="admin-skeleton" />
        ) : items.length === 0 ? (
          <div className="admin-empty">No location pages found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Location</th>
                  <th>URL Slug</th>
                
                  <th>Updated</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item._id}>
                    <td>{(page - 1) * PAGE_LIMIT + idx + 1}</td>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="admin-page-subtitle">{item.hero?.title || '—'}</div>
                    </td>
                    <td>
                      <code>/{item.slug}/</code>
                    </td>
                    
                    <td>
                      {item.updatedAt || item.createdAt
                        ? new Date(item.updatedAt || item.createdAt).toLocaleString()
                        : '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`admin-badge ${
                          item.status === 'published'
                            ? 'admin-badge-success'
                            : 'admin-badge-neutral'
                        }`}
                        onClick={() => handleToggleStatus(item)}
                      >
                        {item.status}
                      </button>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <a
                          href={`/${item.slug}/`}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          title="View live page"
                        >
                          <ExternalLink size={18} />
                        </a>
                        <Link
                          to={`/admin/location-pages/${item._id}/edit`}
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          title="Edit page"
                        >
                          <Edit2 size={18} />
                        </Link>
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          title="Delete page"
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Location Page"
        message={`Delete "${deleteTarget?.name}" (/${deleteTarget?.slug}/)?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
