import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Edit2, ExternalLink, Plus, Trash2 } from 'lucide-react';
import SearchFilter from '../../components/SearchFilter';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import { deleteBlog, listBlogs, updateBlogStatus } from '../../services/blogApi';
import { exportToCsv } from '../../utils/csvUtils';

const BLOG_EXPORT_COLUMNS = [
  { key: 'title', label: 'Title' },
  { key: 'slug', label: 'Slug' },
  { key: 'category', label: 'Category', format: (r) => r.category?.name || r.categoryName || '' },
  { key: 'author', label: 'Author' },
  { key: 'status', label: 'Status' },
  { key: 'excerpt', label: 'Excerpt' },
  { key: 'publishedAt', label: 'Published At' },
];

export default function BlogList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listBlogs({ page, limit: 12, search, status });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleStatus = async (blog) => {
    const nextStatus = blog.status === 'published' ? 'draft' : 'published';
    try {
      await updateBlogStatus(blog._id, nextStatus);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBlog(deleteTarget._id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    setError('');
    try {
      const res = await listBlogs({ page: 1, limit: 1000, search, status });
      exportToCsv('blogs', BLOG_EXPORT_COLUMNS, res.items || items);
    } catch (err) {
      setError(err.message || 'Failed to export blogs.');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Blog Management</h1>
          <p className="admin-page-subtitle">
            Create, edit, publish, or save articles as drafts. Drafts remain hidden publicly.
          </p>
        </div>
        <div className="admin-filter-group">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={handleExport}
          >
            <Download size={16} aria-hidden="true" />
            Export CSV
          </button>
          <Link to="/admin/blogs/new" className="admin-btn admin-btn-primary">
            <Plus size={16} aria-hidden="true" />
            Create Blog
          </Link>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-card">
        <SearchFilter
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search title, slug, author..."
          filters={[
            {
              key: 'status',
              label: 'Status',
              value: status,
              onChange: (val) => {
                setStatus(val);
                setPage(1);
              },
              options: [
                { value: 'all', label: 'All Statuses' },
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
                { value: 'scheduled', label: 'Scheduled' },
              ],
            },
          ]}
        />

        {loading ? (
          <div className="admin-skeleton" />
        ) : items.length === 0 ? (
          <div className="admin-empty">No blog articles found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Title &amp; Slug</th>
                  <th>Categories</th>
                  <th>Status</th>
                  <th>Published Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((b, idx) => (
                  <tr key={b._id}>
                    <td>{(page - 1) * (pagination.limit || 12) + idx + 1}</td>
                    <td>
                      <strong>{b.title}</strong>
                      <div className="admin-page-subtitle">/{b.slug}/</div>
                    </td>
                    <td>
                      {(b.categories || []).map((c) => c.name).join(', ') || '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`admin-badge ${
                          b.status === 'published'
                            ? 'admin-badge-success'
                            : 'admin-badge-warning'
                        }`}
                        onClick={() => handleToggleStatus(b)}
                        title="Click to toggle Published/Draft"
                      >
                        {b.status}
                      </button>
                    </td>
                    <td>
                      {b.publishedAt
                        ? new Date(b.publishedAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        {b.status === 'published' && (
                          <Link
                            to={`/${b.slug}/`}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-btn admin-btn-outline admin-btn-sm"
                            title="View Live Article"
                          >
                            <ExternalLink size={14} />
                          </Link>
                        )}
                        <Link
                          to={`/admin/blogs/${b._id}/edit`}
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          title="Edit Blog"
                        >
                          <Edit2 size={14} />
                        </Link>
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => setDeleteTarget(b)}
                          title="Delete Blog"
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

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={setPage}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Blog Post"
        message={`Delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
