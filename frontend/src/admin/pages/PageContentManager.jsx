import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Sparkles, Trash2, Upload } from 'lucide-react';
import { SITE } from '../../data/site';
import { resolveMediaUrl, uploadAdminImage } from '../services/adminApi';
import {
  getAdminPageContent,
  updateAdminPageContent,
} from '../services/pageContentApi';

function buildDefaultSchema(tab, data) {
  const baseOrg = {
    '@type': 'MedicalOrganization',
    name: SITE.name,
    url: SITE.domain,
    telephone: SITE.phoneDisplay,
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '244 Fifth Avenue, Suite M115',
      addressLocality: 'New York',
      addressRegion: 'NY',
      postalCode: '10001',
      addressCountry: 'US',
    },
    sameAs: [SITE.social?.instagram, SITE.social?.facebook].filter(Boolean),
  };

  if (tab === 'home') {
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@graph': [
          baseOrg,
          {
            '@type': 'WebSite',
            name: SITE.name,
            url: data?.seo?.canonical || `${SITE.domain}/`,
            description: data?.seo?.description || '',
          },
        ],
      },
      null,
      2
    );
  }

  if (tab === 'about') {
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: data?.seo?.title || data?.mission?.title || 'About Us',
        description: data?.seo?.description || '',
        url: data?.seo?.canonical || `${SITE.domain}/about-us/`,
        mainEntity: baseOrg,
      },
      null,
      2
    );
  }

  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: data?.seo?.title || data?.title || 'Medical Specialties',
      description: data?.seo?.description || '',
      url: data?.seo?.canonical || `${SITE.domain}/specialty/`,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: (data?.items || []).map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.title,
          description: item.subtitle,
        })),
      },
    },
    null,
    2
  );
}

function ImageField({ label, value, onChange, fullWidth = false }) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAdminImage(file);
      if (res?.url) onChange(res.url);
    } catch {
      // user can retry or paste URL
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className={`admin-field ${fullWidth ? 'admin-field-full' : ''}`}>
      <label className="admin-label">{label}</label>
      <div className="admin-upload-row" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          type="text"
          className="admin-input"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/..."
        />
        <label
          className="admin-btn admin-btn-outline admin-btn-sm"
          style={{ cursor: 'pointer', whiteSpace: 'nowrap', margin: 0 }}
        >
          <Upload size={14} />
          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            style={{ display: 'none' }}
          />
        </label>
      </div>
      {value && (
        <img
          src={resolveMediaUrl(value)}
          alt={label}
          style={{
            marginTop: 6,
            maxHeight: 68,
            maxWidth: 160,
            borderRadius: 6,
            border: '1px solid var(--admin-border)',
            objectFit: 'cover',
          }}
        />
      )}
    </div>
  );
}

function SectionCard({ title, children }) {
  return (
    <div className="admin-card" style={{ marginBottom: '1.25rem' }}>
      <div className="admin-card-header">
        <h2 className="admin-card-title">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function PageContentManager() {
  const [activeTab, setActiveTab] = useState('home');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadPage = useCallback(async (slug) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await getAdminPageContent(slug);
      setData(res.data || {});
    } catch (err) {
      setError(err.message || 'Failed to load page content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(activeTab);
  }, [activeTab, loadPage]);

  const setNested = (path, value) => {
    setData((prev) => {
      const next = structuredClone(prev || {});
      let cur = next;
      for (let i = 0; i < path.length - 1; i += 1) {
        const key = path[i];
        if (cur[key] === undefined || cur[key] === null) {
          cur[key] = typeof path[i + 1] === 'number' ? [] : {};
        }
        cur = cur[key];
      }
      cur[path[path.length - 1]] = value;
      return next;
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!data) return;
    setError('');
    setSuccess('');

    const rawSchema = data.seo?.schemaJson;
    if (rawSchema && rawSchema.trim()) {
      try {
        JSON.parse(rawSchema);
      } catch {
        setError('Schema Markup (JSON-LD) contains invalid JSON. Please fix or re-generate it.');
        return;
      }
    }

    setSaving(true);
    try {
      await updateAdminPageContent(activeTab, data);
      const label =
        activeTab === 'home'
          ? 'Home Page'
          : activeTab === 'about'
            ? 'About Us Page'
            : 'Specialty Page';
      setSuccess(`${label} content saved successfully.`);
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Page Content Manager</h1>
          <p className="admin-page-subtitle">
            Edit Home Page, About Us Page, and Specialty Page headings, descriptions, cards, images, and SEO.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={handleSave}
          disabled={saving || loading || !data}
        >
          <Save size={16} />
          <span>{saving ? 'Saving...' : 'Save Page Content'}</span>
        </button>
      </div>

      <div className="admin-tabs" style={{ marginBottom: '1.25rem' }}>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          Home Page
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'about' ? 'active' : ''}`}
          onClick={() => setActiveTab('about')}
        >
          About Us Page
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'specialty' ? 'active' : ''}`}
          onClick={() => setActiveTab('specialty')}
        >
          Specialty Page
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      {loading || !data ? (
        <div className="admin-card admin-skeleton" />
      ) : (
        <form onSubmit={handleSave}>
          <SectionCard title="SEO Settings">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-label">SEO Title</label>
                <input
                  type="text"
                  className="admin-input"
                  value={data.seo?.title || ''}
                  onChange={(e) => setNested(['seo', 'title'], e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Canonical URL</label>
                <input
                  type="text"
                  className="admin-input"
                  value={data.seo?.canonical || ''}
                  onChange={(e) => setNested(['seo', 'canonical'], e.target.value)}
                />
              </div>
              <div className="admin-field admin-field-full">
                <label className="admin-label">SEO Keywords (comma separated)</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="workers comp doctor near me, nyc work injury doctor, ..."
                  value={data.seo?.keywords || ''}
                  onChange={(e) => setNested(['seo', 'keywords'], e.target.value)}
                />
              </div>
              <div className="admin-field admin-field-full">
                <label className="admin-label">Meta Description</label>
                <textarea
                  rows={2}
                  className="admin-textarea"
                  value={data.seo?.description || ''}
                  onChange={(e) => setNested(['seo', 'description'], e.target.value)}
                />
              </div>
              <div className="admin-field admin-field-full">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 4,
                  }}
                >
                  <label className="admin-label" style={{ margin: 0 }}>
                    Schema Markup (JSON-LD)
                  </label>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => {
                      setError('');
                      setNested(['seo', 'schemaJson'], buildDefaultSchema(activeTab, data));
                    }}
                  >
                    <Sparkles size={14} />
                    <span>Generate Schema</span>
                  </button>
                </div>
                <textarea
                  rows={6}
                  className="admin-textarea"
                  style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
                  placeholder='Click "Generate Schema" or paste valid JSON-LD here...'
                  value={data.seo?.schemaJson || ''}
                  onChange={(e) => setNested(['seo', 'schemaJson'], e.target.value)}
                />
              </div>
            </div>
          </SectionCard>

          {activeTab === 'home' ? (
            <>
              <SectionCard title="1. Hero & Form Header">
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.hero?.eyebrow || ''}
                      onChange={(e) => setNested(['hero', 'eyebrow'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Main Hero Title (H1)</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.hero?.title || ''}
                      onChange={(e) => setNested(['hero', 'title'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Form Box Title</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.hero?.formTitle || ''}
                      onChange={(e) => setNested(['hero', 'formTitle'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Form Box Subtitle</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.hero?.formSubtitle || ''}
                      onChange={(e) => setNested(['hero', 'formSubtitle'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Hero Subtitle</label>
                    <textarea
                      rows={3}
                      className="admin-textarea"
                      value={data.hero?.subtitle || ''}
                      onChange={(e) => setNested(['hero', 'subtitle'], e.target.value)}
                    />
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="2. Network Intro Section">
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.networkIntro?.eyebrow || ''}
                      onChange={(e) => setNested(['networkIntro', 'eyebrow'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Heading</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.networkIntro?.title || ''}
                      onChange={(e) => setNested(['networkIntro', 'title'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Description</label>
                    <textarea
                      rows={3}
                      className="admin-textarea"
                      value={data.networkIntro?.description || ''}
                      onChange={(e) =>
                        setNested(['networkIntro', 'description'], e.target.value)
                      }
                    />
                  </div>
                  <ImageField
                    label="Section Image"
                    value={data.networkIntro?.image || ''}
                    onChange={(url) => setNested(['networkIntro', 'image'], url)}
                    fullWidth
                  />
                </div>
              </SectionCard>

              <SectionCard title="3. Medical Specialties Section">
                <div className="admin-form-grid" style={{ marginBottom: '1rem' }}>
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.specialtiesSection?.eyebrow || ''}
                      onChange={(e) =>
                        setNested(['specialtiesSection', 'eyebrow'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Section Title</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.specialtiesSection?.title || ''}
                      onChange={(e) =>
                        setNested(['specialtiesSection', 'title'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Section Description</label>
                    <textarea
                      rows={2}
                      className="admin-textarea"
                      value={data.specialtiesSection?.description || ''}
                      onChange={(e) =>
                        setNested(['specialtiesSection', 'description'], e.target.value)
                      }
                    />
                  </div>
                </div>

                {(data.specialties || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 'var(--admin-radius-sm)',
                      marginBottom: '0.75rem',
                      background: 'var(--admin-bg)',
                    }}
                  >
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label className="admin-label">Specialty Title #{idx + 1}</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.title || ''}
                          onChange={(e) =>
                            setNested(['specialties', idx, 'title'], e.target.value)
                          }
                        />
                      </div>
                      <ImageField
                        label="Image"
                        value={item.image || ''}
                        onChange={(url) => setNested(['specialties', idx, 'image'], url)}
                      />
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Description</label>
                        <textarea
                          rows={2}
                          className="admin-textarea"
                          value={item.description || ''}
                          onChange={(e) =>
                            setNested(['specialties', idx, 'description'], e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </SectionCard>

              <SectionCard title="4. Injuries by Body Area">
                <div className="admin-form-grid" style={{ marginBottom: '1rem' }}>
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.injuriesSection?.eyebrow || ''}
                      onChange={(e) =>
                        setNested(['injuriesSection', 'eyebrow'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Section Title</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.injuriesSection?.title || ''}
                      onChange={(e) =>
                        setNested(['injuriesSection', 'title'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Section Description</label>
                    <textarea
                      rows={2}
                      className="admin-textarea"
                      value={data.injuriesSection?.description || ''}
                      onChange={(e) =>
                        setNested(['injuriesSection', 'description'], e.target.value)
                      }
                    />
                  </div>
                </div>

                {(data.bodyInjuries || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 'var(--admin-radius-sm)',
                      marginBottom: '0.75rem',
                      background: 'var(--admin-bg)',
                    }}
                  >
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label className="admin-label">Injury Area Title #{idx + 1}</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.title || ''}
                          onChange={(e) =>
                            setNested(['bodyInjuries', idx, 'title'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field">
                        <label className="admin-label">Conditions (comma separated)</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={(item.conditions || []).join(', ')}
                          onChange={(e) =>
                            setNested(
                              ['bodyInjuries', idx, 'conditions'],
                              e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean)
                            )
                          }
                        />
                      </div>
                      <div className="admin-field">
                        <label className="admin-label">Description</label>
                        <textarea
                          rows={2}
                          className="admin-textarea"
                          value={item.description || ''}
                          onChange={(e) =>
                            setNested(['bodyInjuries', idx, 'description'], e.target.value)
                          }
                        />
                      </div>
                      <ImageField
                        label="Image"
                        value={item.image || ''}
                        onChange={(url) => setNested(['bodyInjuries', idx, 'image'], url)}
                      />
                    </div>
                  </div>
                ))}
              </SectionCard>

              <SectionCard title="5. Why Patients Choose Us">
                <div className="admin-form-grid" style={{ marginBottom: '1rem' }}>
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.whyChooseSection?.eyebrow || ''}
                      onChange={(e) =>
                        setNested(['whyChooseSection', 'eyebrow'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Section Title</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.whyChooseSection?.title || ''}
                      onChange={(e) =>
                        setNested(['whyChooseSection', 'title'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Section Description</label>
                    <textarea
                      rows={2}
                      className="admin-textarea"
                      value={data.whyChooseSection?.description || ''}
                      onChange={(e) =>
                        setNested(['whyChooseSection', 'description'], e.target.value)
                      }
                    />
                  </div>
                </div>

                {(data.whyChooseUs || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 'var(--admin-radius-sm)',
                      marginBottom: '0.75rem',
                      background: 'var(--admin-bg)',
                    }}
                  >
                    <div className="admin-form-grid">
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Step #{idx + 1} Title</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.title || ''}
                          onChange={(e) =>
                            setNested(['whyChooseUs', idx, 'title'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Description</label>
                        <textarea
                          rows={2}
                          className="admin-textarea"
                          value={item.description || ''}
                          onChange={(e) =>
                            setNested(['whyChooseUs', idx, 'description'], e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </SectionCard>

              <SectionCard title="6. Patient Testimonials">
                <div className="admin-form-grid" style={{ marginBottom: '1rem' }}>
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.testimonialsSection?.eyebrow || ''}
                      onChange={(e) =>
                        setNested(['testimonialsSection', 'eyebrow'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Section Title</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.testimonialsSection?.title || ''}
                      onChange={(e) =>
                        setNested(['testimonialsSection', 'title'], e.target.value)
                      }
                    />
                  </div>
                </div>

                {(data.testimonials || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 'var(--admin-radius-sm)',
                      marginBottom: '0.75rem',
                      background: 'var(--admin-bg)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <strong style={{ fontSize: '0.85rem' }}>Testimonial #{idx + 1}</strong>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() =>
                          setNested(
                            ['testimonials'],
                            (data.testimonials || []).filter((_, i) => i !== idx)
                          )
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label className="admin-label">Patient Name</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.name || ''}
                          onChange={(e) =>
                            setNested(['testimonials', idx, 'name'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field">
                        <label className="admin-label">Location</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.location || ''}
                          onChange={(e) =>
                            setNested(['testimonials', idx, 'location'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Quote</label>
                        <textarea
                          rows={2}
                          className="admin-textarea"
                          value={item.quote || ''}
                          onChange={(e) =>
                            setNested(['testimonials', idx, 'quote'], e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() =>
                    setNested(
                      ['testimonials'],
                      [...(data.testimonials || []), { name: '', location: '', quote: '' }]
                    )
                  }
                >
                  <Plus size={14} />
                  <span>Add Testimonial</span>
                </button>
              </SectionCard>
            </>
          ) : activeTab === 'about' ? (
            <>
              <SectionCard title="1. Banner & Mission">
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.mission?.eyebrow || ''}
                      onChange={(e) => setNested(['mission', 'eyebrow'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Main Title (H1)</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.mission?.title || ''}
                      onChange={(e) => setNested(['mission', 'title'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Mission Body</label>
                    <textarea
                      rows={4}
                      className="admin-textarea"
                      value={data.mission?.body || ''}
                      onChange={(e) => setNested(['mission', 'body'], e.target.value)}
                    />
                  </div>
                  <ImageField
                    label="Banner Image"
                    value={data.mission?.bannerImage || ''}
                    onChange={(url) => setNested(['mission', 'bannerImage'], url)}
                  />
                  <ImageField
                    label="Support Section Image"
                    value={data.mission?.image || ''}
                    onChange={(url) => setNested(['mission', 'image'], url)}
                  />
                </div>
              </SectionCard>

              <SectionCard title="2. How We Support Injured Workers">
                <div className="admin-form-grid" style={{ marginBottom: '1rem' }}>
                  <div className="admin-field">
                    <label className="admin-label">Section Heading</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.mission?.supportTitle || ''}
                      onChange={(e) =>
                        setNested(['mission', 'supportTitle'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Rating</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.mission?.rating || ''}
                      onChange={(e) => setNested(['mission', 'rating'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Rating Label</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.mission?.ratingLabel || ''}
                      onChange={(e) =>
                        setNested(['mission', 'ratingLabel'], e.target.value)
                      }
                    />
                  </div>
                </div>

                {(data.mission?.highlights || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 'var(--admin-radius-sm)',
                      marginBottom: '0.75rem',
                      background: 'var(--admin-bg)',
                    }}
                  >
                    <div className="admin-form-grid">
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Highlight #{idx + 1} Title</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.title || ''}
                          onChange={(e) =>
                            setNested(['mission', 'highlights', idx, 'title'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Description</label>
                        <textarea
                          rows={2}
                          className="admin-textarea"
                          value={item.description || ''}
                          onChange={(e) =>
                            setNested(
                              ['mission', 'highlights', idx, 'description'],
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </SectionCard>

              <SectionCard title="3. Our Values">
                <div className="admin-form-grid" style={{ marginBottom: '1rem' }}>
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.valuesSection?.eyebrow || ''}
                      onChange={(e) =>
                        setNested(['valuesSection', 'eyebrow'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Section Title</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.valuesSection?.title || ''}
                      onChange={(e) =>
                        setNested(['valuesSection', 'title'], e.target.value)
                      }
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Section Description</label>
                    <textarea
                      rows={2}
                      className="admin-textarea"
                      value={data.valuesSection?.description || ''}
                      onChange={(e) =>
                        setNested(['valuesSection', 'description'], e.target.value)
                      }
                    />
                  </div>
                </div>

                {(data.values || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 'var(--admin-radius-sm)',
                      marginBottom: '0.75rem',
                      background: 'var(--admin-bg)',
                    }}
                  >
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label className="admin-label">Value #{idx + 1} Title</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.title || ''}
                          onChange={(e) =>
                            setNested(['values', idx, 'title'], e.target.value)
                          }
                        />
                      </div>
                      <ImageField
                        label="Icon / Image"
                        value={item.image || ''}
                        onChange={(url) => setNested(['values', idx, 'image'], url)}
                      />
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Description</label>
                        <textarea
                          rows={2}
                          className="admin-textarea"
                          value={item.description || ''}
                          onChange={(e) =>
                            setNested(['values', idx, 'description'], e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </SectionCard>
            </>
          ) : (
            <>
              <SectionCard title="1. Specialty Banner">
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-label">Eyebrow</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.eyebrow || ''}
                      onChange={(e) => setNested(['eyebrow'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Main Title (H1)</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={data.title || ''}
                      onChange={(e) => setNested(['title'], e.target.value)}
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Intro Description</label>
                    <textarea
                      rows={3}
                      className="admin-textarea"
                      value={data.intro || ''}
                      onChange={(e) => setNested(['intro'], e.target.value)}
                    />
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="2. Specialty Sections">
                {(data.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 'var(--admin-radius-sm)',
                      marginBottom: '0.75rem',
                      background: 'var(--admin-bg)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <strong style={{ fontSize: '0.85rem' }}>
                        Specialty Section #{idx + 1}
                      </strong>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() =>
                          setNested(
                            ['items'],
                            (data.items || []).filter((_, i) => i !== idx)
                          )
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label className="admin-label">Eyebrow</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.eyebrow || ''}
                          onChange={(e) =>
                            setNested(['items', idx, 'eyebrow'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field">
                        <label className="admin-label">Title</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.title || ''}
                          onChange={(e) =>
                            setNested(['items', idx, 'title'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">Subtitle</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={item.subtitle || ''}
                          onChange={(e) =>
                            setNested(['items', idx, 'subtitle'], e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field admin-field-full">
                        <label className="admin-label">
                          Paragraphs (separate paragraphs with a blank line)
                        </label>
                        <textarea
                          rows={4}
                          className="admin-textarea"
                          value={(item.paragraphs || []).join('\n\n')}
                          onChange={(e) =>
                            setNested(
                              ['items', idx, 'paragraphs'],
                              e.target.value
                                .split(/\n\s*\n/)
                                .map((p) => p.trim())
                                .filter(Boolean)
                            )
                          }
                        />
                      </div>
                      <ImageField
                        label="Section Image"
                        value={item.image || ''}
                        onChange={(url) => setNested(['items', idx, 'image'], url)}
                        fullWidth
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() =>
                    setNested(
                      ['items'],
                      [
                        ...(data.items || []),
                        {
                          id: `specialty-${Date.now()}`,
                          eyebrow: '',
                          title: '',
                          subtitle: '',
                          paragraphs: [],
                          image: '',
                        },
                      ]
                    )
                  }
                >
                  <Plus size={14} />
                  <span>Add Specialty Section</span>
                </button>
              </SectionCard>
            </>
          )}

          {activeTab !== 'specialty' && (
            <SectionCard title="Bottom CTA Banner">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-label">CTA Heading</label>
                <input
                  type="text"
                  className="admin-input"
                  value={data.ctaBanner?.title || ''}
                  onChange={(e) => setNested(['ctaBanner', 'title'], e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Button Text</label>
                <input
                  type="text"
                  className="admin-input"
                  value={data.ctaBanner?.buttonText || ''}
                  onChange={(e) => setNested(['ctaBanner', 'buttonText'], e.target.value)}
                />
              </div>
              <div className="admin-field admin-field-full">
                <label className="admin-label">CTA Description</label>
                <textarea
                  rows={2}
                  className="admin-textarea"
                  value={data.ctaBanner?.description || ''}
                  onChange={(e) => setNested(['ctaBanner', 'description'], e.target.value)}
                />
              </div>
            </div>
          </SectionCard>
          )}
        </form>
      )}
    </div>
  );
}
