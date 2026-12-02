import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Eye } from 'lucide-react';
import SearchFilter from '../../components/SearchFilter';
import Pagination from '../../components/Pagination';
import {
  listAppointments,
  updateAppointmentStatus,
} from '../../services/appointmentApi';
import { exportToCsv } from '../../utils/csvUtils';

const APPOINTMENT_EXPORT_COLUMNS = [
  { key: 'name', label: 'Patient Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'zipCode', label: 'ZIP Code' },
  { key: 'accidentDate', label: 'Accident Date' },
  { key: 'hasAttorney', label: 'Has Attorney' },
  { key: 'doctorName', label: 'Doctor Name' },
  { key: 'doctorPhone', label: 'Doctor Phone' },
  { key: 'message', label: 'Message' },
  { key: 'status', label: 'Status' },
  {
    key: 'createdAt',
    label: 'Submitted At',
    format: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : ''),
  },
];

const STATUS_BADGE = {
  pending: 'admin-badge-warning',
  new: 'admin-badge-warning',
  confirmed: 'admin-badge-info',
  scheduled: 'admin-badge-info',
  completed: 'admin-badge-success',
  closed: 'admin-badge-success',
  cancelled: 'admin-badge-danger',
};

export default function AppointmentList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setStatus(searchParams.get('status') || 'all');
  }, [searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listAppointments({ page, limit: 15, search, status, date });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status, date]);

  useEffect(() => {
    load();
  }, [load]);

  const handleQuickStatus = async (id, nextStatus) => {
    try {
      await updateAppointmentStatus(id, { status: nextStatus });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExport = async () => {
    setError('');
    try {
      const res = await listAppointments({ page: 1, limit: 1000, search, status, date });
      exportToCsv('appointments', APPOINTMENT_EXPORT_COLUMNS, res.items || items);
    } catch (err) {
      setError(err.message || 'Failed to export appointments.');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Appointments</h1>
          <p className="admin-page-subtitle">
            Review patient inquiries, track status transitions, and manage bookings.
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

      <div className="admin-card">
        <SearchFilter
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search patient, email, phone, doctor..."
          filters={[
            {
              key: 'status',
              label: 'Status',
              value: status,
              onChange: (val) => {
                setStatus(val);
                setPage(1);
                setSearchParams(val === 'all' ? {} : { status: val });
              },
              options: [
                { value: 'all', label: 'All Statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'confirmed', label: 'Confirmed' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' },
              ],
            },
          ]}
          actions={
            <input
              type="date"
              className="admin-input"
              aria-label="Filter by accident date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
            />
          }
        />

        {loading ? (
          <div className="admin-skeleton" />
        ) : items.length === 0 ? (
          <div className="admin-empty">No appointments found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Patient</th>
                  <th>Provider</th>
                  <th>Accident Date</th>
                  <th>Attorney</th>
                  <th>Status</th>
                  <th>Quick Update</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a, idx) => (
                  <tr key={a._id}>
                    <td>{(page - 1) * (pagination.limit || 15) + idx + 1}</td>
                    <td>
                      <strong>{a.name}</strong>
                      <div className="admin-page-subtitle">
                        {a.phone} · {a.email}
                      </div>
                    </td>
                    <td>{a.doctorName || 'General Request'}</td>
                    <td>{a.accidentDate}</td>
                    <td>{a.hasAttorney}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          STATUS_BADGE[a.status] || 'admin-badge-neutral'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="admin-select"
                        aria-label={`Change status for ${a.name}`}
                        value={a.status}
                        onChange={(e) => handleQuickStatus(a._id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <Link
                        to={`/admin/appointments/${a._id}`}
                        className="admin-btn admin-btn-outline admin-btn-sm"
                      >
                        <Eye size={14} aria-hidden="true" />
                        View
                      </Link>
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
    </div>
  );
}
