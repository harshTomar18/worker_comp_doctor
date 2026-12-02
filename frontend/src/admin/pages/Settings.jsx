import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { fetchSettings, updateSettings } from '../services/adminApi';

export default function Settings() {
  const [form, setForm] = useState({
    siteName: '',
    phoneDisplay: '',
    appointmentPhoneDisplay: '',
    email: '',
    address: '',
    hours: '',
    disclaimer: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSettings()
      .then((res) => {
        if (res.data) {
          setForm({
            siteName: res.data.siteName || '',
            phoneDisplay: res.data.phoneDisplay || '',
            appointmentPhoneDisplay: res.data.appointmentPhoneDisplay || '',
            email: res.data.email || '',
            address: res.data.address || '',
            hours: res.data.hours || '',
            disclaimer: res.data.disclaimer || '',
          });
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateSettings(form);
      setSuccess('Site settings updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-card admin-skeleton" />;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Settings</h1>
          <p className="admin-page-subtitle">
            Manage global business contact information and disclaimers.
          </p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <form className="admin-card" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label className="admin-label">Site Name</label>
            <input
              type="text"
              className="admin-input"
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Contact Email</label>
            <input
              type="email"
              className="admin-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Primary Phone</label>
            <input
              type="text"
              className="admin-input"
              value={form.phoneDisplay}
              onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Appointment Phone</label>
            <input
              type="text"
              className="admin-input"
              value={form.appointmentPhoneDisplay}
              onChange={(e) =>
                setForm({ ...form, appointmentPhoneDisplay: e.target.value })
              }
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Office Address</label>
            <input
              type="text"
              className="admin-input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label className="admin-label">Business Hours</label>
            <input
              type="text"
              className="admin-input"
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label className="admin-label">Legal Disclaimer</label>
            <textarea
              className="admin-textarea"
              value={form.disclaimer}
              onChange={(e) => setForm({ ...form, disclaimer: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-modal-actions">
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
