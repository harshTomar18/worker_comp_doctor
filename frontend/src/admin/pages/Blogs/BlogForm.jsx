import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import RichTextEditor from '../../components/RichTextEditor';
import { resolveMediaUrl, uploadAdminImage } from '../../services/adminApi';
import { createBlog, getBlog, updateBlog } from '../../services/blogApi';
import { listCategories } from '../../services/categoryApi';

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const INITIAL = {
  title: '',
  slug: '',
  excerpt: '',
  contentHtml: '',
  featuredImage: '',
  categories: [],
  author: '',
  tagsText: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  seoCanonical: '',
  seoRobots: 'index, follow',
  status: 'draft',
  publishedAt: '',
};

export default function BlogForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      listCategories(),
      isEdit ? getBlog(id) : Promise.resolve(null),
    ])
      .then(([catsRes, blogRes]) => {
        setAllCategories(catsRes.data || []);
        if (blogRes?.data) {
          const b = blogRes.data;
          setForm({
            title: b.title || '',
            slug: b.slug || '',
            excerpt: b.excerpt || '',
            contentHtml: b.contentHtml || '',
            featuredImage: b.featuredImage || '',
            categories: (b.categories || []).map((c) => c._id || c),
            author: b.author || '',
            tagsText: (b.tags || []).join(', '),
            seoTitle: b.seo?.title || '',
            seoDescription: b.seo?.description || '',
            seoKeywords: b.seo?.keywords || '',
            seoCanonical: b.seo?.canonical || '',
            seoRobots: b.seo?.robots || 'index, follow',
            status: b.status || 'draft',
            publishedAt: b.publishedAt
              ? new Date(b.publishedAt).toISOString().slice(0, 10)
              : '',
          });
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAdminImage(file);
      setForm((prev) => ({ ...prev, featuredImage: res.url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleCategory = (catId) => {
    setForm((prev) => {
      const exists = prev.categories.includes(catId);
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== catId)
          : [...prev.categories, catId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const finalSlug = slugify(form.slug || form.title);
    if (!form.title.trim() || !finalSlug || !form.contentHtml.trim()) {
      setError('Blog title, slug, and main content are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: finalSlug,
        excerpt: form.excerpt.trim(),
        contentHtml: form.contentHtml,
        featuredImage: form.featuredImage.trim(),
        categories: form.categories,
        author: form.author.trim(),
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        seo: {
          title: form.seoTitle.trim() || form.title.trim(),
          description: form.seoDescription.trim(),
          keywords: form.seoKeywords.trim(),
          canonical:
            form.seoCanonical.trim() ||
            `https://workerscompdoctorsnearme.com/${finalSlug}/`,
          robots: form.seoRobots.trim() || 'index, follow',
        },
        status: form.status,
        publishedAt: form.publishedAt || null,
      };
      if (isEdit) await updateBlog(id, payload);
      else await createBlog(payload);
      navigate('/admin/blogs');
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
          <h1>{isEdit ? 'Edit Blog Post' : 'Create Blog Post'}</h1>
          <p className="admin-page-subtitle">
            Manage article content, categories, featured image, and WordPress-compatible SEO URLs.
          </p>
        </div>
        <Link to="/admin/blogs" className="admin-btn admin-btn-outline">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Blogs
        </Link>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <form className="admin-card" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label className="admin-label">Blog Title *</label>
            <input
              type="text"
              className="admin-input"
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  title,
                  slug: isEdit ? prev.slug : slugify(title),
                }));
              }}
              required
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">URL Slug *</label>
            <input
              type="text"
              className="admin-input"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
            />
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-label">Short Description / Excerpt</label>
            <textarea
              className="admin-textarea"
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            />
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-label">Main Content *</label>
            <RichTextEditor
              value={form.contentHtml}
              onChange={(html) => setForm((prev) => ({ ...prev, contentHtml: html }))}
            />
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-label">Featured Image</label>
            <div className="admin-upload-row">
              {form.featuredImage && (
                <img
                  src={resolveMediaUrl(form.featuredImage)}
                  alt="Featured"
                  className="admin-image-preview"
                />
              )}
              <input
                type="text"
                className="admin-input"
                placeholder="/images/... or /uploads/..."
                value={form.featuredImage}
                onChange={(e) => setForm({ ...form, featuredImage: e.target.value })}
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
            <label className="admin-label">Categories</label>
            <div className="admin-checkbox-row">
              {allCategories.map((cat) => (
                <label key={cat._id} className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.categories.includes(cat._id)}
                    onChange={() => toggleCategory(cat._id)}
                  />
                  {cat.name}
                </label>
              ))}
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Author</label>
            <input
              type="text"
              className="admin-input"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Tags (comma separated)</label>
            <input
              type="text"
              className="admin-input"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Publication Status</label>
            <select
              className="admin-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>

          <div className="admin-field">
            <label className="admin-label">Published Date</label>
            <input
              type="date"
              className="admin-input"
              value={form.publishedAt}
              onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">SEO Meta Title</label>
            <input
              type="text"
              className="admin-input"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Canonical URL</label>
            <input
              type="text"
              className="admin-input"
              value={form.seoCanonical}
              onChange={(e) => setForm({ ...form, seoCanonical: e.target.value })}
            />
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-label">SEO Meta Description</label>
            <textarea
              className="admin-textarea"
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Meta Keywords</label>
            <input
              type="text"
              className="admin-input"
              value={form.seoKeywords}
              onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Robots Configuration</label>
            <input
              type="text"
              className="admin-input"
              value={form.seoRobots}
              onChange={(e) => setForm({ ...form, seoRobots: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-modal-actions">
          <Link to="/admin/blogs" className="admin-btn admin-btn-outline">
            Cancel
          </Link>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? 'Saving...' : isEdit ? 'Update Blog' : 'Save Blog'}
          </button>
        </div>
      </form>
    </div>
  );
}
