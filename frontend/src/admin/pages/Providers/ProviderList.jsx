import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Star, Trash2 } from 'lucide-react';
import SearchFilter from '../../components/SearchFilter';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import { resolveMediaUrl } from '../../services/adminApi';
import {
  deleteProvider,
  listProviders,
  updateProvider,
} from '../../services/providerApi';
import { listMasterItems } from '../../services/masterApi';

export default function ProviderList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [specialtyOptions, setSpecialtyOptions] = useState([
    'Physical Therapy',
    'Pain Management',
    'Chiropractic',
    'Orthopedics',
  ]);

  useEffect(() => {
    listMasterItems('specialty')
      .then((res) => {
        const specs = (res.data || [])
          .filter((r) => r.isActive)
          .map((r) => r.name);
        if (specs.length > 0) setSpecialtyOptions(specs);
      })
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listProviders({ page, limit: 12, search, category, status });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load providers.');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, status]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleActive = async (provider) => {
    try {
      await updateProvider(provider._id, { isActive: !provider.isActive });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleFeatured = async (provider) => {
    try {
      await updateProvider(provider._id, { featured: !provider.featured });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProvider(deleteTarget._id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Providers Management</h1>
          <p className="admin-page-subtitle">
            Manage doctors, specialties, locations, featured status, and public visibility.
          </p>
        </div>
        <Link to="/admin/providers/new" className="admin-btn admin-btn-primary">
          <Plus size={16} aria-hidden="true" />
          Add Provider
        </Link>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-card">
        <SearchFilter
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search name, specialty, address..."
          filters={[
            {
              key: 'category',
              label: 'Category',
              value: category,
              onChange: (val) => {
                setCategory(val);
                setPage(1);
              },
              options: [
                { value: 'All', label: 'All Categories' },
                ...specialtyOptions.map((s) => ({ value: s, label: s })),
              ],
            },
            {
              key: 'status',
              label: 'Status',
              value: status,
              onChange: (val) => {
                setStatus(val);
                setPage(1);
              },
              options: [
                { value: 'all', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
          ]}
        />

        {loading ? (
          <div className="admin-skeleton" />
        ) : items.length === 0 ? (
          <div className="admin-empty">No providers matched your filters.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Provider</th>
                  <th>Category / Specialty</th>
                  <th>Location</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p, idx) => (
                  <tr key={p._id}>
                    <td>{(page - 1) * 12 + idx + 1}</td>
                    <td>
                      <div className="admin-filter-group">
                        {p.image && (
                          <img
                            src={resolveMediaUrl(p.image)}
                            alt={p.name}
                            className="admin-table-thumb"
                          />
                        )}
                        <div>
                          <strong>{p.name}</strong>
                          <div className="admin-page-subtitle">{p.address}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{p.category}</div>
                      <div className="admin-page-subtitle">{p.specialty}</div>
                    </td>
                    <td>{p.location}</td>
                    <td>
                      <button
                        type="button"
                        className={`admin-btn admin-btn-sm ${
                          p.featured ? 'admin-btn-blue' : 'admin-btn-outline'
                        }`}
                        onClick={() => handleToggleFeatured(p)}
                        title="Toggle Featured"
                      >
                        <Star size={13} aria-hidden="true" />
                        {p.featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`admin-badge ${
                          p.isActive ? 'admin-badge-success' : 'admin-badge-neutral'
                        }`}
                        onClick={() => handleToggleActive(p)}
                      >
                        {p.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <Link
                          to={`/admin/providers/${p._id}/edit`}
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          title="Edit Provider"
                        >
                          <Edit2 size={14} />
                        </Link>
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete Provider"
                        >
                          <Trash2 size={14} />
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
          total={pagination.total}
          onPageChange={setPage}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Provider"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This will also remove them from the public provider network.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
