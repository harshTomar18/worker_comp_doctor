import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Trash2, X } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import SearchFilter from '../components/SearchFilter';
import {
  deleteDoctorInquiry,
  listDoctorInquiries,
  updateDoctorInquiry,
} from '../services/doctorInquiryApi';
import { exportToCsv } from '../utils/csvUtils';

const INQUIRY_EXPORT_COLUMNS = [
  { key: 'doctorName', label: 'Doctor Name' },
  { key: 'clinicName', label: 'Clinic Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'specialty', label: 'Specialty' },
  { key: 'location', label: 'Location' },
  { key: 'insuranceAccepted', label: 'Insurance Accepted' },
  { key: 'notes', label: 'Notes' },
  { key: 'status', label: 'Status' },
  { key: 'adminNote', label: 'Admin Note' },
  {
    key: 'createdAt',
    label: 'Submitted At',
    format: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : ''),
  },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const STATUS_BADGE = {
  pending: 'admin-badge-amber',
  reviewed: 'admin-badge-blue',
  approved: 'admin-badge-green',
  rejected: 'admin-badge-red',
};

export default function DoctorInquiries() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('pending');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 20 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await listDoctorInquiries(params);
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, limit: 20, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load doctor inquiries.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openModal = (item) => {
    setSelected(item);
    setEditStatus(item.status || 'pending');
    setAdminNote(item.adminNote || '');
  };

  const closeModal = () => {
    if (saving) return;
    setSelected(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError('');
    try {
      await updateDoctorInquiry(selected._id, {
        status: editStatus,
        adminNote,
      });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to update inquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDoctorInquiry(deleteTarget._id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to delete inquiry.');
    }
  };

  const startIndex = ((pagination.page || 1) - 1) * (pagination.limit || 20);

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Doctor &amp; Clinic Inquiries</h1>
          <p className="admin-page-subtitle">
            Review provider directory applications submitted from /for-doctors/.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-outline"
          onClick={async () => {
            const params = { page: 1, limit: 1000 };
            if (search.trim()) params.search = search.trim();
            if (statusFilter !== 'all') params.status = statusFilter;
            const res = await listDoctorInquiries(params);
            exportToCsv('doctor-inquiries', INQUIRY_EXPORT_COLUMNS, res.items || items);
          }}
        >
          <Download size={16} aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`admin-btn ${
                  statusFilter === opt.value ? 'admin-btn-primary' : 'admin-btn-secondary'
                }`}
                onClick={() => {
                  setStatusFilter(opt.value);
                  setPage(1);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <SearchFilter
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search doctor, clinic, email, specialty..."
          />
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 64 }}>S.No.</th>
                <th>Doctor &amp; Clinic</th>
                <th>Contact</th>
                <th>Specialty &amp; Location</th>
                <th>Status</th>
                <th>Submitted</th>
                <th style={{ width: 110 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    Loading doctor inquiries...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="admin-table-empty">
                    No doctor or clinic inquiries found.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr key={item._id}>
                    <td>{startIndex + idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.doctorName}</div>
                      <div className="admin-muted" style={{ fontSize: 13 }}>
                        {item.clinicName}
                      </div>
                    </td>
                    <td>
                      <div>{item.email}</div>
                      <div className="admin-muted" style={{ fontSize: 13 }}>
                        {item.phone}
                      </div>
                    </td>
                    <td>
                      <div>{item.specialty}</div>
                      <div className="admin-muted" style={{ fontSize: 13 }}>
                        {item.location}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          STATUS_BADGE[item.status] || 'admin-badge-amber'
                        }`}
                      >
                        {item.status || 'pending'}
                      </span>
                    </td>
                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          title="View & Update Status"
                          onClick={() => openModal(item)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-danger"
                          title="Delete Inquiry"
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={pagination.page || 1}
          totalPages={pagination.totalPages || 1}
          total={pagination.total || 0}
          onPageChange={setPage}
        />
      </div>

      {selected && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2>Doctor Application Details</h2>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div style={{ display: 'grid', gap: 10, marginBottom: 16, fontSize: 14 }}>
                  <div>
                    <strong>Doctor:</strong> {selected.doctorName}
                  </div>
                  <div>
                    <strong>Practice / Clinic:</strong> {selected.clinicName}
                  </div>
                  <div>
                    <strong>Email:</strong> {selected.email}
                  </div>
                  <div>
                    <strong>Phone:</strong> {selected.phone}
                  </div>
                  <div>
                    <strong>Specialty:</strong> {selected.specialty}
                  </div>
                  <div>
                    <strong>Location:</strong> {selected.location}
                  </div>
                  <div>
                    <strong>Insurance / Case Types:</strong>{' '}
                    {Array.isArray(selected.insuranceAccepted) &&
                    selected.insuranceAccepted.length > 0
                      ? selected.insuranceAccepted.join(', ')
                      : '—'}
                  </div>
                  <div>
                    <strong>Practice Details &amp; Notes:</strong> {selected.notes || '—'}
                  </div>
                </div>

                <div className="admin-form-group">
                  <label htmlFor="inquiry-status">Status</label>
                  <select
                    id="inquiry-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className="admin-form-group">
                  <label htmlFor="inquiry-admin-note">Admin Note</label>
                  <textarea
                    id="inquiry-admin-note"
                    rows={3}
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Internal review notes..."
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Doctor Inquiry"
        message={`Are you sure you want to delete the application from ${deleteTarget?.doctorName || 'this doctor'}?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
