import { useCallback, useEffect, useState } from 'react';
import { Download, Edit2, Plus, Trash2, X } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import SearchFilter from '../components/SearchFilter';
import {
  createRedirect,
  deleteRedirect,
  listRedirects,
  updateRedirect,
} from '../services/redirectApi';
import { exportToCsv } from '../utils/csvUtils';

const REDIRECT_EXPORT_COLUMNS = [
  { key: 'fromPath', label: 'From Path' },
  { key: 'toPath', label: 'To Path' },
  { key: 'statusCode', label: 'Status Code' },
  { key: 'notes', label: 'Notes' },
  { key: 'isActive', label: 'Active' },
];

const INITIAL_FORM = {
  fromPath: '',
  toPath: '',
  statusCode: 301,
  notes: '',
  isActive: true,
};

export default function RedirectManager() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listRedirects({ page, limit: 25, search, status });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load redirects.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    load();
  }, [load]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setForm({
      fromPath: item.fromPath,
      toPath: item.toPath,
      statusCode: item.statusCode || 301,
      notes: item.notes || '',
      isActive: item.isActive !== false,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fromPath.trim() || !form.toPath.trim()) {
      setError('From Path and To Path are required.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateRedirect(editingId, form);
      } else {
        await createRedirect(form);
      }
      setModalOpen(false);
      setEditingId(null);
      setForm(INITIAL_FORM);
      load();
    } catch (err) {
      setError(err.message || 'Failed to save redirect.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      await updateRedirect(item._id, { isActive: !item.isActive });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRedirect(deleteTarget._id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>301 / 302 Redirect Manager</h1>
          <p className="admin-page-subtitle">
            Manage server-side SEO redirects for old or changed URLs. Active rules execute immediately before page rendering.
          </p>
        </div>
        <div className="admin-filter-group">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={async () => {
              const res = await listRedirects({ page: 1, limit: 1000, search, status });
              exportToCsv('redirects', REDIRECT_EXPORT_COLUMNS, res.items || items);
            }}
          >
            <Download size={16} aria-hidden="true" />
            Export CSV
          </button>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openAddModal}>
            <Plus size={16} aria-hidden="true" />
            Add Redirect
          </button>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-card">
        <SearchFilter
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search from/to path or notes..."
          filters={[
            {
              key: 'status',
              label: 'Status',
              value: status,
              onChange: (val) => {
                setStatus(val);
                setPage(1);
              },
              options: [
                { value: 'all', label: 'All Rules' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
          ]}
        />

        {loading ? (
          <div className="admin-skeleton" />
        ) : items.length === 0 ? (
          <div className="admin-empty">No redirects configured yet.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>From Path</th>
                  <th>To Path / URL</th>
                  <th>Type</th>
                  <th>Hits</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item._id}>
                    <td>{(page - 1) * 25 + idx + 1}</td>
                    <td>
                      <code>{item.fromPath}</code>
                      {item.notes && (
                        <div className="admin-page-subtitle">{item.notes}</div>
                      )}
                    </td>
                    <td>
                      <code>{item.toPath}</code>
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-neutral">
                        {item.statusCode}
                      </span>
                    </td>
                    <td>{item.hits ?? 0}</td>
                    <td>
                      <button
                        type="button"
                        className={`admin-badge ${
                          item.isActive
                            ? 'admin-badge-success'
                            : 'admin-badge-neutral'
                        }`}
                        onClick={() => handleToggleActive(item)}
                      >
                        {item.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          onClick={() => openEditModal(item)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeleteTarget(item)}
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
          onPageChange={setPage}
        />
      </div>

      {modalOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="admin-modal">
            <div className="admin-modal-head">
              <h2>{editingId ? 'Edit Redirect Rule' : 'Add Redirect Rule'}</h2>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label="Close dialog"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-field mb-4">
                <label className="admin-label">From Path *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="/old-queens-doctor/"
                  value={form.fromPath}
                  onChange={(e) => setForm({ ...form, fromPath: e.target.value })}
                  required
                />
              </div>

              <div className="admin-field mb-4">
                <label className="admin-label">To Path or Full URL *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="/workers-comp-doctor-near-me-in-queens/"
                  value={form.toPath}
                  onChange={(e) => setForm({ ...form, toPath: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-grid mb-4">
                <div className="admin-field">
                  <label className="admin-label">Redirect Type</label>
                  <select
                    className="admin-select"
                    value={form.statusCode}
                    onChange={(e) =>
                      setForm({ ...form, statusCode: Number(e.target.value) })
                    }
                  >
                    <option value={301}>301 — Permanent (SEO)</option>
                    <option value={302}>302 — Temporary</option>
                  </select>
                </div>
                <div className="admin-field">
                  <label className="admin-label">Status</label>
                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm({ ...form, isActive: e.target.checked })
                      }
                    />
                    <span>Active</span>
                  </label>
                </div>
              </div>

              <div className="admin-field mb-4">
                <label className="admin-label">Notes (optional)</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. Old WordPress URL migration"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={saving}
                >
                  <Plus size={15} aria-hidden="true" />
                  {saving ? 'Saving...' : editingId ? 'Update Redirect' : 'Add Redirect'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Redirect"
        message={`Delete redirect from "${deleteTarget?.fromPath}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
