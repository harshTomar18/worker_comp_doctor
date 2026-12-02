import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, RefreshCw, Save, Trash2, Upload } from 'lucide-react';
import RichTextEditor from '../../components/RichTextEditor';
import { resolveMediaUrl, uploadAdminImage } from '../../services/adminApi';
import { listMasterItems } from '../../services/masterApi';
import {
  createLocationPage,
  getLocationPage,
  updateLocationPage,
} from '../../services/locationPageApi';

const INITIAL = {
  name: '',
  slug: '',
  city: '',
  state: 'NY',
  hero: { eyebrow: '', title: '', description: '' },
  trustBadges: [
    "Workers' Compensation Accepted",
    'No-Fault Insurance Accepted',
    'Same-Day Appointments',
    'Board-Certified Specialists',
  ],
  networkHeading: '',
  networkDescription: '',
  about: { eyebrow: 'About This Service', title: '', image: '', content: '' },
  conditionsEyebrow: 'Conditions We Help You Find Care For',
  conditionsTitle: '',
  conditions: [],
  processEyebrow: 'How It Works',
  processTitle: '',
  steps: [],
  faqTitle: '',
  faqs: [],
  ctaBanner: { title: '', description: '' },
  internalLinksHeading: 'Explore Nearby Locations & Specialties',
  internalLinks: [],
  seo: {
    title: '',
    description: '',
    keywords: '',
    canonical: '',
    robots: 'index, follow',
    schemaJson: '',
    autoGenerateSchema: true,
  },
  status: 'published',
  isActive: true,
};

function buildAutoSchema(data) {
  const slug = data.slug || `workers-comp-doctor-near-me-in-${slugify(data.name)}`;
  const url =
    data.seo?.canonical ||
    `https://workerscompdoctorsnearme.com/${slug}/`;
  const graph = [
    {
      '@type': 'MedicalWebPage',
      name: data.seo?.title || data.hero?.title || data.name,
      url,
      description: data.seo?.description || data.hero?.description || '',
      about: {
        '@type': 'MedicalBusiness',
        name: 'WorkersCompDoctorsNearMe.com',
        areaServed: {
          '@type': 'Place',
          name: data.name || data.city || 'New York',
          address: {
            '@type': 'PostalAddress',
            addressLocality: data.city || data.name || '',
            addressRegion: data.state || 'NY',
            addressCountry: 'US',
          },
        },
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://workerscompdoctorsnearme.com/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: data.name || 'Location',
          item: url,
        },
      ],
    },
  ];

  if ((data.faqs || []).length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: data.faqs
        .filter((f) => f.q && f.a)
        .map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
    });
  }

  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': graph,
    },
    null,
    2
  );
}

function stripScriptTags(raw = '') {
  return String(raw)
    .trim()
    .replace(/^<script[^>]*>/i, '')
    .replace(/<\/script>\s*$/i, '')
    .trim();
}

function validateJson(raw) {
  const cleaned = stripScriptTags(raw);
  if (!cleaned) return { valid: true, error: '', cleaned: '' };
  try {
    JSON.parse(cleaned);
    return { valid: true, error: '', cleaned };
  } catch (err) {
    return { valid: false, error: err.message, cleaned };
  }
}

function slugify(val) {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const TABS = [
  { key: 'general', label: 'General & URL' },
  { key: 'hero', label: 'Hero & Trust' },
  { key: 'about', label: 'Network & About' },
  { key: 'conditions', label: 'Conditions & Steps' },
  { key: 'faqs', label: 'FAQs & CTA' },
  { key: 'seo', label: 'SEO & Interlinking' },
  { key: 'schema', label: 'Schema (JSON-LD)' },
];

export default function LocationPageForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('general');
  const [form, setForm] = useState(INITIAL);
  const [masterLocations, setMasterLocations] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    listMasterItems('location')
      .then((res) => setMasterLocations((res.data || []).filter((r) => r.isActive)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    getLocationPage(id)
      .then((res) => {
        const d = res.data;
        const aboutContent =
          d.about?.content ||
          (d.about?.paragraphs || []).map((p) => `<p>${p}</p>`).join('');
        setForm({
          name: d.name || '',
          slug: d.slug || '',
          city: d.city || '',
          state: d.state || '',
          hero: {
            eyebrow: d.hero?.eyebrow || '',
            title: d.hero?.title || '',
            description: d.hero?.description || '',
          },
          trustBadges: d.trustBadges || [],
          networkHeading: d.networkHeading || '',
          networkDescription: d.networkDescription || '',
          about: {
            eyebrow: d.about?.eyebrow || '',
            title: d.about?.title || '',
            image: d.about?.image || '',
            content: aboutContent,
          },
          conditionsEyebrow: d.conditionsEyebrow || '',
          conditionsTitle: d.conditionsTitle || '',
          conditions: d.conditions || [],
          processEyebrow: d.processEyebrow || 'How It Works',
          processTitle: d.processTitle || '',
          steps: d.steps || [],
          faqTitle: d.faqTitle || '',
          faqs: d.faqs || [],
          ctaBanner: {
            title: d.ctaBanner?.title || '',
            description: d.ctaBanner?.description || '',
          },
          internalLinksHeading: d.internalLinksHeading || '',
          internalLinks: d.internalLinks || [],
          seo: {
            title: d.seo?.title || '',
            description: d.seo?.description || '',
            keywords: d.seo?.keywords || '',
            canonical: d.seo?.canonical || '',
            robots: d.seo?.robots || 'index, follow',
            schemaJson: d.seo?.schemaJson || '',
            autoGenerateSchema: d.seo?.autoGenerateSchema !== false,
          },
          status: d.status || 'published',
          isActive: d.isActive !== false,
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await uploadAdminImage(file);
      setForm((prev) => ({ ...prev, about: { ...prev.about, image: res.url } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const updateArrayItem = (field, index, key, value) => {
    setForm((prev) => {
      const next = [...prev[field]];
      next[index] = key === null ? value : { ...next[index], [key]: value };
      return { ...prev, [field]: next };
    });
  };

  const addArrayItem = (field, emptyItem) => {
    setForm((prev) => ({ ...prev, [field]: [...prev[field], emptyItem] }));
  };

  const removeArrayItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const slug = form.slug || `workers-comp-doctor-near-me-in-${slugify(form.name)}`;
      const schemaCheck = validateJson(form.seo.schemaJson);
      if (!schemaCheck.valid) {
        setError(`Invalid JSON-LD Schema: ${schemaCheck.error}`);
        setActiveTab('schema');
        setSaving(false);
        return;
      }
      const finalSchemaJson =
        form.seo.autoGenerateSchema && !schemaCheck.cleaned
          ? buildAutoSchema({ ...form, slug })
          : schemaCheck.cleaned;
      const payload = {
        ...form,
        slug,
        path: `/${slug}/`,
        seo: {
          ...form.seo,
          schemaJson: finalSchemaJson,
        },
      };
      if (isEdit) {
        await updateLocationPage(id, payload);
      } else {
        await createLocationPage(payload);
      }
      navigate('/admin/location-pages');
    } catch (err) {
      setError(err.message || 'Failed to save location page.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-card admin-skeleton" />;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>{isEdit ? `Edit Location Page: ${form.name}` : 'Add Location Page'}</h1>
          <p className="admin-page-subtitle">
            Manage all page sections, SEO metadata, FAQs, and internal links.
          </p>
        </div>
        <Link to="/admin/location-pages" className="admin-btn admin-btn-outline">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Location Pages
        </Link>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="admin-tabs" role="tablist" aria-label="Location Page Sections">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`admin-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 1. Basic & URL Info */}
        {activeTab === 'general' && (
        <div className="admin-card">
          <h2 className="admin-card-title mb-4">1. Location & URL Configuration</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Location / Borough Name *</label>
              <select
                className="admin-select"
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  const matched = masterLocations.find((l) => l.name === name);
                  setForm((prev) => ({
                    ...prev,
                    name,
                    city: matched?.city ?? prev.city,
                    state: matched?.state ?? prev.state,
                    slug:
                      isEdit || !name
                        ? prev.slug
                        : `workers-comp-doctor-near-me-in-${slugify(name)}`,
                  }));
                }}
                required
              >
                <option value="">Select Location / Borough</option>
                {(form.name && !masterLocations.some((l) => l.name === form.name)
                  ? [{ _id: 'current', name: form.name }, ...masterLocations]
                  : masterLocations
                ).map((l) => (
                  <option key={l._id} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <label className="admin-label">URL Slug (WordPress SEO URL) *</label>
              <input
                type="text"
                className="admin-input"
                placeholder="workers-comp-doctor-near-me-in-brooklyn"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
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
              <label className="admin-label">Publication Status</label>
              <select
                className="admin-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="admin-field">
              <label className="admin-label">Visibility</label>
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Active on public site</span>
              </label>
            </div>
          </div>
        </div>
        )}

        {/* 2. Hero & Trust Badges */}
        {activeTab === 'hero' && (
        <div className="admin-card">
          <h2 className="admin-card-title mb-4">2. Hero Section & Trust Strip</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Hero Eyebrow</label>
              <input
                type="text"
                className="admin-input"
                value={form.hero.eyebrow}
                onChange={(e) =>
                  setForm({ ...form, hero: { ...form.hero, eyebrow: e.target.value } })
                }
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Hero H1 Title *</label>
              <input
                type="text"
                className="admin-input"
                value={form.hero.title}
                onChange={(e) =>
                  setForm({ ...form, hero: { ...form.hero, title: e.target.value } })
                }
                required
              />
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">Hero Description</label>
              <textarea
                rows={4}
                className="admin-textarea"
                value={form.hero.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hero: { ...form.hero, description: e.target.value },
                  })
                }
              />
            </div>
          </div>

          <div className="admin-field admin-field-full mt-4">
            <div className="admin-card-header">
              <label className="admin-label">Trust Badges</label>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => addArrayItem('trustBadges', '')}
              >
                <Plus size={14} /> Add Badge
              </button>
            </div>
            <div className="admin-form-grid">
              {form.trustBadges.map((badge, idx) => (
                <div key={idx} className="admin-filter-group">
                  <input
                    type="text"
                    className="admin-input"
                    value={badge}
                    onChange={(e) =>
                      updateArrayItem('trustBadges', idx, null, e.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger admin-btn-sm"
                    onClick={() => removeArrayItem('trustBadges', idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}

        {/* 3. Providers Network & About Section */}
        {activeTab === 'about' && (
        <div className="admin-card">
          <h2 className="admin-card-title mb-4">3. Local Network & About Section</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Providers Network Heading</label>
              <input
                type="text"
                className="admin-input"
                value={form.networkHeading}
                onChange={(e) => setForm({ ...form, networkHeading: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">About Eyebrow</label>
              <input
                type="text"
                className="admin-input"
                value={form.about.eyebrow}
                onChange={(e) =>
                  setForm({ ...form, about: { ...form.about, eyebrow: e.target.value } })
                }
              />
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">Providers Network Description</label>
              <textarea
                rows={2}
                className="admin-textarea"
                value={form.networkDescription}
                onChange={(e) =>
                  setForm({ ...form, networkDescription: e.target.value })
                }
              />
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">About Section H2 Title</label>
              <input
                type="text"
                className="admin-input"
                value={form.about.title}
                onChange={(e) =>
                  setForm({ ...form, about: { ...form.about, title: e.target.value } })
                }
              />
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">About Section Image</label>
              <div className="admin-upload-row">
                {form.about.image && (
                  <img
                    src={resolveMediaUrl(form.about.image)}
                    alt="About section"
                    className="admin-avatar admin-avatar-lg"
                  />
                )}
                <input
                  type="text"
                  className="admin-input"
                  placeholder="/images/... or uploaded URL"
                  value={form.about.image}
                  onChange={(e) =>
                    setForm({ ...form, about: { ...form.about, image: e.target.value } })
                  }
                />
                <label className="admin-btn admin-btn-outline">
                  <Upload size={16} />
                  {uploading ? 'Uploading...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">
                About Content (supports internal links for SEO)
              </label>
              <RichTextEditor
                value={form.about.content}
                onChange={(html) =>
                  setForm({ ...form, about: { ...form.about, content: html } })
                }
              />
            </div>
          </div>
        </div>
        )}

        {/* 4. Conditions & 5. Steps */}
        {activeTab === 'conditions' && (
        <>
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">4. Workplace Conditions / Injuries</h2>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() =>
                addArrayItem('conditions', { title: '', description: '' })
              }
            >
              <Plus size={14} /> Add Condition
            </button>
          </div>
          <div className="admin-form-grid mb-4">
            <div className="admin-field">
              <label className="admin-label">Conditions Eyebrow</label>
              <input
                type="text"
                className="admin-input"
                value={form.conditionsEyebrow}
                onChange={(e) =>
                  setForm({ ...form, conditionsEyebrow: e.target.value })
                }
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Conditions Heading</label>
              <input
                type="text"
                className="admin-input"
                value={form.conditionsTitle}
                onChange={(e) =>
                  setForm({ ...form, conditionsTitle: e.target.value })
                }
              />
            </div>
          </div>
          {form.conditions.map((cond, idx) => (
            <div key={idx} className="admin-form-grid mb-4">
              <div className="admin-field">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Condition title"
                  value={cond.title}
                  onChange={(e) =>
                    updateArrayItem('conditions', idx, 'title', e.target.value)
                  }
                />
              </div>
              <div className="admin-filter-group">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Condition description"
                  value={cond.description}
                  onChange={(e) =>
                    updateArrayItem('conditions', idx, 'description', e.target.value)
                  }
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => removeArrayItem('conditions', idx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 5. How It Works Steps */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">5. How It Works Steps</h2>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() => addArrayItem('steps', { title: '', description: '' })}
            >
              <Plus size={14} /> Add Step
            </button>
          </div>
          <div className="admin-form-grid mb-4">
            <div className="admin-field">
              <label className="admin-label">Process Eyebrow</label>
              <input
                type="text"
                className="admin-input"
                value={form.processEyebrow}
                onChange={(e) =>
                  setForm({ ...form, processEyebrow: e.target.value })
                }
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Process Heading</label>
              <input
                type="text"
                className="admin-input"
                value={form.processTitle}
                onChange={(e) =>
                  setForm({ ...form, processTitle: e.target.value })
                }
              />
            </div>
          </div>
          {form.steps.map((step, idx) => (
            <div key={idx} className="admin-form-grid mb-4">
              <div className="admin-field">
                <input
                  type="text"
                  className="admin-input"
                  placeholder={`Step ${idx + 1} title`}
                  value={step.title}
                  onChange={(e) =>
                    updateArrayItem('steps', idx, 'title', e.target.value)
                  }
                />
              </div>
              <div className="admin-filter-group">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Step description"
                  value={step.description}
                  onChange={(e) =>
                    updateArrayItem('steps', idx, 'description', e.target.value)
                  }
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => removeArrayItem('steps', idx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
        </>
        )}

        {/* 6. FAQs & CTA Banner */}
        {activeTab === 'faqs' && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">6. FAQs (Auto-Generates FAQ Schema)</h2>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() => addArrayItem('faqs', { q: '', a: '' })}
            >
              <Plus size={14} /> Add FAQ
            </button>
          </div>
          <div className="admin-field mb-4">
            <label className="admin-label">FAQ Section Heading</label>
            <input
              type="text"
              className="admin-input"
              value={form.faqTitle}
              onChange={(e) => setForm({ ...form, faqTitle: e.target.value })}
            />
          </div>
          {form.faqs.map((faq, idx) => (
            <div key={idx} className="admin-form-grid mb-4">
              <div className="admin-field">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Question"
                  value={faq.q}
                  onChange={(e) => updateArrayItem('faqs', idx, 'q', e.target.value)}
                />
              </div>
              <div className="admin-filter-group">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Answer"
                  value={faq.a}
                  onChange={(e) => updateArrayItem('faqs', idx, 'a', e.target.value)}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => removeArrayItem('faqs', idx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          <h3 className="admin-card-title mt-6 mb-4">CTA Banner</h3>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">CTA Title</label>
              <input
                type="text"
                className="admin-input"
                value={form.ctaBanner.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ctaBanner: { ...form.ctaBanner, title: e.target.value },
                  })
                }
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">CTA Description</label>
              <input
                type="text"
                className="admin-input"
                value={form.ctaBanner.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ctaBanner: { ...form.ctaBanner, description: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>
        )}

        {/* 7. SEO Interlinking & 8. SEO Metadata */}
        {activeTab === 'seo' && (
        <>
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">7. SEO Internal Links (Interlinking)</h2>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() => addArrayItem('internalLinks', { label: '', url: '' })}
            >
              <Plus size={14} /> Add Internal Link
            </button>
          </div>
          <div className="admin-field mb-4">
            <label className="admin-label">Interlinking Section Heading</label>
            <input
              type="text"
              className="admin-input"
              value={form.internalLinksHeading}
              onChange={(e) =>
                setForm({ ...form, internalLinksHeading: e.target.value })
              }
            />
          </div>
          {form.internalLinks.map((link, idx) => (
            <div key={idx} className="admin-form-grid mb-4">
              <div className="admin-field">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Anchor text (e.g. Workers Comp Doctor Near Me in Queens)"
                  value={link.label}
                  onChange={(e) =>
                    updateArrayItem('internalLinks', idx, 'label', e.target.value)
                  }
                />
              </div>
              <div className="admin-filter-group">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="/workers-comp-doctor-near-me-in-queens/"
                  value={link.url}
                  onChange={(e) =>
                    updateArrayItem('internalLinks', idx, 'url', e.target.value)
                  }
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => removeArrayItem('internalLinks', idx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 8. SEO Metadata */}
        <div className="admin-card">
          <h2 className="admin-card-title mb-4">8. SEO Metadata</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Meta Title</label>
              <input
                type="text"
                className="admin-input"
                value={form.seo.title}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, title: e.target.value } })
                }
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Robots</label>
              <select
                className="admin-select"
                value={form.seo.robots}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, robots: e.target.value } })
                }
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
            <div className="admin-field admin-field-full">
              <label className="admin-label">Meta Description</label>
              <textarea
                rows={2}
                className="admin-textarea"
                value={form.seo.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seo: { ...form.seo, description: e.target.value },
                  })
                }
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Meta Keywords</label>
              <input
                type="text"
                className="admin-input"
                value={form.seo.keywords}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, keywords: e.target.value } })
                }
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Canonical URL</label>
              <input
                type="text"
                className="admin-input"
                placeholder="https://workerscompdoctorsnearme.com/workers-comp-doctor-near-me-in-..."
                value={form.seo.canonical}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seo: { ...form.seo, canonical: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>
        </>
        )}

        {/* 9. Schema (JSON-LD) */}
        {activeTab === 'schema' && (
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title">9. Structured Data Schema (JSON-LD)</h2>
              <p className="admin-page-subtitle">
                Auto-generate MedicalWebPage, BreadcrumbList, and FAQPage schema from this page, or edit/add custom JSON-LD for SEO.
              </p>
            </div>
            <div className="admin-filter-group">
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => {
                  const check = validateJson(form.seo.schemaJson);
                  if (!check.valid) {
                    setError(`Invalid JSON: ${check.error}`);
                    return;
                  }
                  if (!check.cleaned) return;
                  const formatted = JSON.stringify(
                    JSON.parse(check.cleaned),
                    null,
                    2
                  );
                  setForm({
                    ...form,
                    seo: { ...form.seo, schemaJson: formatted },
                  });
                }}
              >
                Format JSON
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-blue admin-btn-sm"
                onClick={() => {
                  setError('');
                  setForm({
                    ...form,
                    seo: { ...form.seo, schemaJson: buildAutoSchema(form) },
                  });
                }}
              >
                <RefreshCw size={14} aria-hidden="true" />
                Auto-Generate Schema
              </button>
            </div>
          </div>

          <div className="admin-field mb-4">
            <label className="admin-checkbox-label">
              <input
                type="checkbox"
                checked={form.seo.autoGenerateSchema}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seo: { ...form.seo, autoGenerateSchema: e.target.checked },
                  })
                }
              />
              <span>Auto-generate schema on save if empty</span>
            </label>
          </div>

          <div className="admin-field">
            <div className="admin-card-header">
              <label className="admin-label">JSON-LD Schema Markup</label>
              {(() => {
                const check = validateJson(form.seo.schemaJson);
                if (!form.seo.schemaJson.trim()) {
                  return (
                    <span className="admin-badge admin-badge-neutral">
                      Empty (uses auto-FAQ schema publicly)
                    </span>
                  );
                }
                return check.valid ? (
                  <span className="admin-badge admin-badge-success">Valid JSON-LD</span>
                ) : (
                  <span className="admin-badge admin-badge-danger">
                    Invalid JSON: {check.error}
                  </span>
                );
              })()}
            </div>
            <textarea
              rows={16}
              className="admin-editor-code"
              style={{ borderRadius: 'var(--admin-radius-sm)' }}
              placeholder='Click "Auto-Generate Schema" above or paste custom JSON-LD here...'
              value={form.seo.schemaJson}
              onChange={(e) =>
                setForm({
                  ...form,
                  seo: { ...form.seo, schemaJson: e.target.value },
                })
              }
              spellCheck={false}
            />
          </div>
        </div>
        )}

        <div className="admin-card">
          <div className="admin-form-actions">
            <Link to="/admin/location-pages" className="admin-btn admin-btn-outline">
              Cancel
            </Link>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <Save size={16} aria-hidden="true" />
              {saving ? 'Saving...' : isEdit ? 'Update Location Page' : 'Create Location Page'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
