import { useCallback, useEffect, useState } from 'react';
import { Download, Edit2, Plus, Trash2, X } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  createMasterItem,
  deleteMasterItem,
  listMasterItems,
  updateMasterItem,
} from '../services/masterApi';
import { exportToCsv } from '../utils/csvUtils';

const MASTER_EXPORT_COLUMNS = [
  { key: 'type', label: 'Type' },
  { key: 'name', label: 'Name' },
  { key: 'city', label: 'City' },
  { key: 'state', label: 'State' },
  { key: 'displayOrder', label: 'Display Order' },
  { key: 'isActive', label: 'Active' },
];

const INITIAL_FORM = {
  name: '',
  city: '',
  state: '',
  displayOrder: 0,
  isActive: true,
};

export default function MasterData() {
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('specialty');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listMasterItems();
      setItems(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isLocation = activeTab === 'location';
  const filtered = items
    .filter((i) => i.type === activeTab)
    .filter((i) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        (i.city || '').toLowerCase().includes(q) ||
        (i.state || '').toLowerCase().includes(q)
      );
    });

  const openAddModal = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || '',
      city: item.city || '',
      state: item.state || '',
      displayOrder: item.displayOrder || 0,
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
    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = isLocation
        ? {
            name: form.name,
            city: form.city,
            state: form.state,
            displayOrder: Number(form.displayOrder) || 0,
            isActive: form.isActive,
          }
        : {
            name: form.name,
            displayOrder: Number(form.displayOrder) || 0,
            isActive: form.isActive,
          };
      if (editingId) {
        await updateMasterItem(editingId, payload);
      } else {
        await createMasterItem({ type: activeTab, ...payload });
      }
      setModalOpen(false);
      setEditingId(null);
      setForm(INITIAL_FORM);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    try {
      await updateMasterItem(item._id, { isActive: !item.isActive });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMasterItem(deleteTarget._id);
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
          <h1>Master Data</h1>
          <p className="admin-page-subtitle">
            Manage Provider Specialties (Category) and Provider Locations (Borough, City, State) used across forms and filters.
          </p>
        </div>
        <div className="admin-filter-group">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => exportToCsv(`master-${activeTab}`, MASTER_EXPORT_COLUMNS, filtered)}
          >
            <Download size={16} aria-hidden="true" />
            Export CSV
          </button>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openAddModal}>
            <Plus size={16} aria-hidden="true" />
            {isLocation ? 'Add Location' : 'Add Specialty'}
          </button>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-card">
        <div className="admin-tabs" role="tablist" aria-label="Master data types">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'specialty'}
            className={`admin-tab ${activeTab === 'specialty' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('specialty');
              setSearch('');
            }}
          >
            Provider Specialties ({items.filter((i) => i.type === 'specialty').length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'location'}
            className={`admin-tab ${activeTab === 'location' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('location');
              setSearch('');
            }}
          >
            Provider Locations ({items.filter((i) => i.type === 'location').length})
          </button>
        </div>

        <div className="admin-toolbar">
          <input
            type="search"
            className="admin-input"
            style={{ maxWidth: 320 }}
            placeholder={
              isLocation
                ? 'Search borough, city, or state...'
                : 'Search specialties...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="admin-skeleton" />
        ) : filtered.length === 0 ? (
          <div className="admin-empty">No items added yet.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Order</th>
                  <th>{isLocation ? 'Borough / Location' : 'Specialty Name'}</th>
                  {isLocation && <th>City / State</th>}
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => (
                  <tr key={item._id}>
                    <td>{idx + 1}</td>
                    <td>{item.displayOrder}</td>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="admin-page-subtitle">{item.slug}</div>
                    </td>
                    {isLocation && (
                      <td>
                        {[item.city, item.state].filter(Boolean).join(', ') || '—'}
                      </td>
                    )}
                    <td>
                      <button
                        type="button"
                        className={`admin-badge ${
                          item.isActive ? 'admin-badge-success' : 'admin-badge-neutral'
                        }`}
                        onClick={() => handleToggle(item)}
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
              <h2>
                {editingId
                  ? `Edit ${isLocation ? 'Location' : 'Specialty'}`
                  : `Add ${isLocation ? 'Location' : 'Specialty'}`}
              </h2>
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
                <label className="admin-label">
                  {isLocation ? 'Borough / Location Name *' : 'Specialty Name *'}
                </label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder={
                    isLocation ? 'e.g. Queens' : 'e.g. Pain Management'
                  }
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              {isLocation && (
                <div className="admin-form-grid mb-4">
                  <div className="admin-field">
                    <label className="admin-label">City (optional)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g. Flushing"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">State (optional)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g. NY"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="admin-form-grid mb-4">
                <div className="admin-field">
                  <label className="admin-label">Display Order</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm({ ...form, displayOrder: Number(e.target.value) })
                    }
                  />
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
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update'
                      : isLocation
                        ? 'Add Location'
                        : 'Add Specialty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Master Item"
        message={`Delete "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
