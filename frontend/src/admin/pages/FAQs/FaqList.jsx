import { useCallback, useEffect, useState } from 'react';
import { Download, Edit2, Plus, Trash2 } from 'lucide-react';
import SearchFilter from '../../components/SearchFilter';
import ConfirmDialog from '../../components/ConfirmDialog';
import RichTextEditor from '../../components/RichTextEditor';
import { createFaq, deleteFaq, listFaqs, updateFaq } from '../../services/faqApi';
import { exportToCsv } from '../../utils/csvUtils';

const FAQ_EXPORT_COLUMNS = [
  { key: 'question', label: 'Question' },
  { key: 'answer', label: 'Answer' },
  { key: 'category', label: 'Category' },
  { key: 'locationSlug', label: 'Location Slug' },
  { key: 'displayOrder', label: 'Display Order' },
  { key: 'isActive', label: 'Active' },
  { key: 'schemaEligible', label: 'Schema Eligible' },
];

const INITIAL_FORM = {
  question: '',
  answer: '',
  category: 'General',
  locationSlug: 'general',
  displayOrder: 1,
  isActive: true,
  schemaEligible: true,
};

export default function FaqList() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [locationSlug, setLocationSlug] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listFaqs({ search, locationSlug });
      setItems(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, locationSlug]);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (faq) => {
    setEditingId(faq._id);
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category || 'General',
      locationSlug: faq.locationSlug || 'general',
      displayOrder: faq.displayOrder || 0,
      isActive: faq.isActive !== false,
      schemaEligible: faq.schemaEligible !== false,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.question.trim() || !form.answer.trim()) {
      setError('Question and Answer are required.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) await updateFaq(editingId, form);
      else await createFaq(form);
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (faq) => {
    try {
      await updateFaq(faq._id, { isActive: !faq.isActive });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteFaq(deleteTarget._id);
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
          <h1>FAQ Management</h1>
          <p className="admin-page-subtitle">
            Manage FAQs, display order, location assignment, and JSON-LD schema eligibility.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-outline"
          onClick={() => exportToCsv('faqs', FAQ_EXPORT_COLUMNS, items)}
        >
          <Download size={16} aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-dashboard-grid">
        <form className="admin-card" onSubmit={handleSubmit}>
          <div className="admin-card-header">
            <h2 className="admin-card-title">{editingId ? 'Edit FAQ' : 'Add FAQ'}</h2>
          </div>
          <div className="admin-field mb-4">
            <label className="admin-label">Question *</label>
            <input
              type="text"
              className="admin-input"
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              required
            />
          </div>
          <div className="admin-field mb-4">
            <label className="admin-label">Answer * (supports internal links for SEO)</label>
            <RichTextEditor
              value={form.answer}
              onChange={(html) => setForm({ ...form, answer: html })}
            />
          </div>
          <div className="admin-form-grid mb-4">
            <div className="admin-field">
              <label className="admin-label">Location Page</label>
              <select
                className="admin-select"
                value={form.locationSlug}
                onChange={(e) => setForm({ ...form, locationSlug: e.target.value })}
              >
                <option value="general">General</option>
                <option value="workers-comp-doctor-near-me-in-queens">Queens</option>
                <option value="workers-comp-doctor-near-me-in-brooklyn">Brooklyn</option>
                <option value="workers-comp-doctor-near-me-in-bronx">Bronx</option>
                <option value="workers-comp-doctor-near-me-in-manhattan">Manhattan</option>
                <option value="workers-comp-doctor-near-me-in-staten-island">Staten Island</option>
                <option value="workers-comp-doctor-near-me-in-westchester">Westchester</option>
              </select>
            </div>
            <div className="admin-field">
              <label className="admin-label">Display Order</label>
              <input
                type="number"
                className="admin-input"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="admin-checkbox-row mb-4">
            <label className="admin-checkbox-label">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Active
            </label>
            <label className="admin-checkbox-label">
              <input
                type="checkbox"
                checked={form.schemaEligible}
                onChange={(e) => setForm({ ...form, schemaEligible: e.target.checked })}
              />
              Include in FAQPage Schema
            </label>
          </div>
          <div className="admin-modal-actions">
            {editingId && (
              <button type="button" className="admin-btn admin-btn-outline" onClick={resetForm}>
                Cancel
              </button>
            )}
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <Plus size={15} aria-hidden="true" />
              {saving ? 'Saving...' : editingId ? 'Update FAQ' : 'Add FAQ'}
            </button>
          </div>
        </form>

        <div className="admin-card">
          <SearchFilter
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search questions or answers..."
            filters={[
              {
                key: 'locationSlug',
                label: 'Location',
                value: locationSlug,
                onChange: setLocationSlug,
                options: [
                  { value: 'all', label: 'All Locations' },
                  { value: 'workers-comp-doctor-near-me-in-queens', label: 'Queens' },
                  { value: 'workers-comp-doctor-near-me-in-brooklyn', label: 'Brooklyn' },
                  { value: 'workers-comp-doctor-near-me-in-bronx', label: 'Bronx' },
                  { value: 'workers-comp-doctor-near-me-in-manhattan', label: 'Manhattan' },
                  { value: 'workers-comp-doctor-near-me-in-staten-island', label: 'Staten Island' },
                  { value: 'workers-comp-doctor-near-me-in-westchester', label: 'Westchester' },
                ],
              },
            ]}
          />

          {loading ? (
            <div className="admin-skeleton" />
          ) : items.length === 0 ? (
            <div className="admin-empty">No FAQs found.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>S.No.</th>
                    <th>Order</th>
                    <th>Question</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((f, idx) => (
                    <tr key={f._id}>
                      <td>{idx + 1}</td>
                      <td>{f.displayOrder}</td>
                      <td>
                        <strong>{f.question}</strong>
                        <div className="admin-page-subtitle">{f.category}</div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`admin-badge ${
                            f.isActive ? 'admin-badge-success' : 'admin-badge-neutral'
                          }`}
                          onClick={() => handleToggleActive(f)}
                        >
                          {f.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td>
                        <div className="admin-table-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn-outline admin-btn-sm"
                            onClick={() => startEdit(f)}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            onClick={() => setDeleteTarget(f)}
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
        title="Delete FAQ"
        message={`Delete FAQ "${deleteTarget?.question}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
