import { useCallback, useEffect, useState } from 'react';
import { Download, Edit2, Plus, Trash2 } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../../services/categoryApi';
import { exportToCsv } from '../../utils/csvUtils';

const CATEGORY_EXPORT_COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'slug', label: 'Slug' },
  { key: 'description', label: 'Description' },
];

export default function CategoryList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listCategories();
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

  const startEdit = (cat) => {
    setEditing(cat._id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
  };

  const resetForm = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing, { name, slug, description });
      } else {
        await createCategory({ name, slug, description });
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget._id);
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
          <h1>Blog Categories</h1>
          <p className="admin-page-subtitle">
            Manage categories used across public blog archives.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-outline"
          onClick={() => exportToCsv('categories', CATEGORY_EXPORT_COLUMNS, items)}
        >
          <Download size={16} aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-dashboard-grid">
        <form className="admin-card" onSubmit={handleSubmit}>
          <div className="admin-card-header">
            <h2 className="admin-card-title">
              {editing ? 'Edit Category' : 'Add Category'}
            </h2>
          </div>
          <div className="admin-field mb-4">
            <label className="admin-label">Name *</label>
            <input
              type="text"
              className="admin-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="admin-field mb-4">
            <label className="admin-label">Slug (optional)</label>
            <input
              type="text"
              className="admin-input"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>
          <div className="admin-field mb-4">
            <label className="admin-label">Description</label>
            <textarea
              className="admin-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="admin-modal-actions">
            {editing && (
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <Plus size={15} aria-hidden="true" />
              {saving ? 'Saving...' : editing ? 'Update Category' : 'Add Category'}
            </button>
          </div>
        </form>

        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">All Categories</h2>
          </div>
          {loading ? (
            <div className="admin-skeleton" />
          ) : items.length === 0 ? (
            <div className="admin-empty">No categories found.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>S.No.</th>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c, idx) => (
                    <tr key={c._id}>
                      <td>{idx + 1}</td>
                      <td><strong>{c.name}</strong></td>
                      <td>/category/{c.slug}/</td>
                      <td>
                        <div className="admin-table-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn-outline admin-btn-sm"
                            onClick={() => startEdit(c)}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            onClick={() => setDeleteTarget(c)}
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
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
