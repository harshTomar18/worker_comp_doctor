import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import { resolveMediaUrl, uploadAdminImage } from '../../services/adminApi';
import {
  createProvider,
  getProvider,
  updateProvider,
} from '../../services/providerApi';
import { listMasterItems } from '../../services/masterApi';

const DEFAULT_SPECIALTIES = [
  'Physical Therapy',
  'Pain Management',
  'Chiropractic',
  'Orthopedics',
];
const DEFAULT_LOCATIONS = [
  'Queens',
  'Brooklyn',
  'Bronx',
  'Manhattan',
  'Staten Island',
  'Westchester',
];

const INITIAL = {
  name: '',
  specialty: '',
  category: 'Chiropractic',
  location: 'Queens',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  phone: '',
  email: '',
  website: '',
  description: '',
  experience: '',
  availability: '',
  image: '',
  insuranceText: "Workers' Comp, No-Fault",
  servicesText: '',
  verified: true,
  featured: false,
  isActive: true,
};

export default function ProviderForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [specialtyOptions, setSpecialtyOptions] = useState(DEFAULT_SPECIALTIES);
  const [locationItems, setLocationItems] = useState(
    DEFAULT_LOCATIONS.map((name) => ({ name, city: '', state: '' }))
  );

  useEffect(() => {
    listMasterItems()
      .then((res) => {
        const rows = res.data || [];
        const specs = rows
          .filter((r) => r.type === 'specialty' && r.isActive)
          .map((r) => r.name);
        const locs = rows
          .filter((r) => r.type === 'location' && r.isActive)
          .map((r) => ({ name: r.name, city: r.city || '', state: r.state || '' }));
        if (specs.length > 0) setSpecialtyOptions(specs);
        if (locs.length > 0) setLocationItems(locs);
      })
      .catch(() => {});
  }, []);

  const locationOptions = locationItems.map((l) => l.name);

  useEffect(() => {
    if (!isEdit) return;
    getProvider(id)
      .then((res) => {
        const d = res.data;
        setForm({
          name: d.name || '',
          specialty: d.specialty || '',
          category: d.category || 'Chiropractic',
          location: d.location || 'Queens',
          address: d.address || '',
          city: d.city || '',
          state: d.state || '',
          zipCode: d.zipCode || '',
          phone: d.phone || '',
          email: d.email || '',
          website: d.website || '',
          description: d.description || '',
          experience: d.experience || '',
          availability: d.availability || '',
          image: d.image || '',
          insuranceText: (d.insurance || []).join(', '),
          servicesText: (d.services || []).join(', '),
          verified: Boolean(d.verified),
          featured: Boolean(d.featured),
          isActive: d.isActive !== false,
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await uploadAdminImage(file);
      setForm((prev) => ({ ...prev, image: res.url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.specialty.trim() || !form.address.trim()) {
      setError('Provider Name, Specialty, and Address are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        insurance: form.insuranceText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        services: form.servicesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (isEdit) await updateProvider(id, payload);
      else await createProvider(payload);
      navigate('/admin/providers');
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
          <h1>{isEdit ? 'Edit Provider' : 'Add New Provider'}</h1>
          <p className="admin-page-subtitle">
            Provider fields sync directly with the public Provider Card layout.
          </p>
        </div>
        <Link to="/admin/providers" className="admin-btn admin-btn-outline">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Providers
        </Link>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <form className="admin-card" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label className="admin-label">Provider Name *</label>
            <input
              type="text"
              className="admin-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Specialty Title (Card Label) *</label>
            <input
              type="text"
              className="admin-input"
              placeholder="e.g. Orthopedic Surgeon"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              required
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Specialty (Category) *</label>
            <select
              className="admin-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {(form.category && !specialtyOptions.includes(form.category)
                ? [form.category, ...specialtyOptions]
                : specialtyOptions
              ).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label className="admin-label">Location / Borough *</label>
            <select
              className="admin-select"
              value={form.location}
              onChange={(e) => {
                const nextLoc = e.target.value;
                const matched = locationItems.find((l) => l.name === nextLoc);
                setForm((prev) => ({
                  ...prev,
                  location: nextLoc,
                  city: matched?.city ? matched.city : prev.city,
                  state: matched?.state ? matched.state : prev.state,
                }));
              }}
            >
              {(form.location && !locationOptions.includes(form.location)
                ? [form.location, ...locationOptions]
                : locationOptions
              ).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-label">Full Address *</label>
            <input
              type="text"
              className="admin-input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">City</label>
            <input
              type="text"
              className="admin-input"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">State</label>
            <input
              type="text"
              className="admin-input"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">ZIP Code</label>
            <input
              type="text"
              className="admin-input"
              value={form.zipCode}
              onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Phone Number</label>
            <input
              type="text"
              className="admin-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Email</label>
            <input
              type="email"
              className="admin-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Website</label>
            <input
              type="text"
              className="admin-input"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Insurance Tags (comma separated)</label>
            <input
              type="text"
              className="admin-input"
              value={form.insuranceText}
              onChange={(e) => setForm({ ...form, insuranceText: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Experience / Availability</label>
            <input
              type="text"
              className="admin-input"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
            />
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-label">Profile Image (URL or Upload)</label>
            <div className="admin-upload-row">
              {form.image && (
                <img
                  src={resolveMediaUrl(form.image)}
                  alt="Preview"
                  className="admin-image-preview"
                />
              )}
              <input
                type="text"
                className="admin-input"
                placeholder="/images/... or /uploads/..."
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
              <label className="admin-btn admin-btn-outline">
                <Upload size={15} aria-hidden="true" />
                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  className="sr-only"
                  onChange={handleUpload}
                />
              </label>
            </div>
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-label">Description</label>
            <textarea
              className="admin-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="admin-field admin-field-full">
            <div className="admin-checkbox-row">
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.verified}
                  onChange={(e) => setForm({ ...form, verified: e.target.checked })}
                />
                Verified Badge
              </label>
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured on Homepage
              </label>
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Active (Visible Publicly)
              </label>
            </div>
          </div>
        </div>

        <div className="admin-modal-actions">
          <Link to="/admin/providers" className="admin-btn admin-btn-outline">
            Cancel
          </Link>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? 'Saving...' : isEdit ? 'Update Provider' : 'Create Provider'}
          </button>
        </div>
      </form>
    </div>
  );
}
