import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import {
  getAppointment,
  updateAppointmentStatus,
} from '../../services/appointmentApi';

export default function AppointmentDetail() {
  const { id } = useParams();
  const [appt, setAppt] = useState(null);
  const [status, setStatus] = useState('pending');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [appointmentType, setAppointmentType] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getAppointment(id)
      .then((res) => {
        const d = res.data;
        setAppt(d);
        setStatus(d.status || 'pending');
        setAppointmentTime(d.appointmentTime || '');
        setAppointmentType(d.appointmentType || '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateAppointmentStatus(id, {
        status,
        appointmentTime,
        appointmentType,
        note,
      });
      setAppt(res.data);
      setNote('');
      setSuccess('Appointment updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-card admin-skeleton" />;
  if (!appt) return <div className="admin-alert admin-alert-error">{error || 'Not found'}</div>;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Appointment Details</h1>
          <p className="admin-page-subtitle">ID: {appt._id}</p>
        </div>
        <Link to="/admin/appointments" className="admin-btn admin-btn-outline">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Appointments
        </Link>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-dashboard-grid">
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Patient &amp; Case Information</h2>
          </div>
          <div className="admin-bar-list">
            <div><strong>Name:</strong> {appt.name}</div>
            <div><strong>Phone:</strong> {appt.phone}</div>
            <div><strong>Email:</strong> {appt.email}</div>
            <div><strong>ZIP Code:</strong> {appt.zipCode}</div>
            <div><strong>Accident Date:</strong> {appt.accidentDate}</div>
            <div><strong>Has Attorney:</strong> {appt.hasAttorney}</div>
            <div><strong>Requested Provider:</strong> {appt.doctorName || 'General Request'}</div>
            <div><strong>Source Page:</strong> {appt.refererTitle || '—'}</div>
            <div><strong>Booked On:</strong> {new Date(appt.createdAt).toLocaleString()}</div>
            <div><strong>Message:</strong> {appt.message || 'No message provided'}</div>
          </div>
        </div>

        <form className="admin-card" onSubmit={handleUpdate}>
          <div className="admin-card-header">
            <h2 className="admin-card-title">Update Status &amp; Schedule</h2>
          </div>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Status</label>
              <select
                className="admin-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="admin-field">
              <label className="admin-label">Appointment Time</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. 10:30 AM"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
              />
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">Appointment Type</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. Workers' Comp Consultation"
                value={appointmentType}
                onChange={(e) => setAppointmentType(e.target.value)}
              />
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">Status Change Note</label>
              <textarea
                className="admin-textarea"
                placeholder="Optional note for audit history..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
          <div className="admin-modal-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <Save size={16} aria-hidden="true" />
              {saving ? 'Saving...' : 'Update Appointment'}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Status History</h2>
        </div>
        {(appt.statusHistory || []).length === 0 ? (
          <div className="admin-empty">No status history recorded yet.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Changed By</th>
                  <th>Note</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {appt.statusHistory.map((h, idx) => (
                  <tr key={idx}>
                    <td>
                      <span className="admin-badge admin-badge-info">{h.status}</span>
                    </td>
                    <td>{h.changedBy || 'System'}</td>
                    <td>{h.note || '—'}</td>
                    <td>{new Date(h.changedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
