import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Edit2,
  Eye,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  createGtmContainer,
  createTag,
  deleteTag,
  listTags,
  toggleTagActive,
  updateTag,
} from '../services/tagApi';

const GTM_ID_REGEX = /^GTM-[A-Z0-9]{4,12}$/i;

const PLACEMENT_META = {
  head: { label: 'HEAD', className: 'tag-placement-head' },
  body_start: { label: 'BODY START', className: 'tag-placement-body_start' },
  body_end: { label: 'BODY END', className: 'tag-placement-body_end' },
};

const CUSTOM_PRESETS = [
  {
    key: 'ga4',
    label: 'Google Analytics 4',
    name: 'Google Analytics 4 (GA4)',
    placement: 'head',
    code: `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>`,
  },
  {
    key: 'clarity',
    label: 'Microsoft Clarity',
    name: 'Clarity tag',
    placement: 'head',
    code: `<script type="text/javascript">
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "YOUR_PROJECT_ID");
</script>`,
  },
  {
    key: 'meta-pixel',
    label: 'Meta Pixel',
    name: 'Meta Pixel',
    placement: 'head',
    code: `<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '123456789012345');
fbq('track', 'PageView');
</script>`,
  },
  {
    key: 'org-schema',
    label: 'Organization Schema',
    name: 'Organization Schema',
    placement: 'head',
    code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "MedicalOrganization",
  "name": "WorkersCompDoctorsNearMe.com",
  "url": "https://workerscompdoctorsnearme.com",
  "telephone": "+1-516-548-1955"
}
</script>`,
  },
  {
    key: 'meta-verify',
    label: 'Site Verification Meta',
    name: 'Google Site Verification',
    placement: 'head',
    code: `<meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />`,
  },
];

function buildGtmHeadPreview(rawId) {
  const id = (rawId || 'GTM-XXXXXXX').trim().toUpperCase();
  return `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${id}');</script>
<!-- End Google Tag Manager -->`;
}

function buildGtmBodyPreview(rawId) {
  const id = (rawId || 'GTM-XXXXXXX').trim().toUpperCase();
  return `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;
}

function detectIdsPreview(code = '') {
  const src = String(code || '');
  const found = new Set();
  const patterns = [
    /\bGTM-[A-Z0-9]{4,12}\b/gi,
    /\bG-[A-Z0-9]{6,14}\b/gi,
    /\bAW-\d{6,14}\b/gi,
    /\bUA-\d{4,10}-\d{1,4}\b/gi,
    /\bDC-\d{6,12}\b/gi,
  ];
  for (const rx of patterns) {
    const matches = src.match(rx);
    if (matches) matches.forEach((m) => found.add(m.toUpperCase()));
  }
  const fbRx = /fbq\(\s*['"]init['"]\s*,\s*['"](\d{8,20})['"]/gi;
  let m;
  while ((m = fbRx.exec(src)) !== null) found.add(`FB-${m[1]}`);
  const clRx = /clarity\.ms\/tag\/([a-z0-9]+)/gi;
  while ((m = clRx.exec(src)) !== null) found.add(`CLARITY-${m[1].toUpperCase()}`);
  return Array.from(found);
}

function validateJsonLd(code = '') {
  const rx = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const blocks = [];
  let m;
  while ((m = rx.exec(code)) !== null) {
    blocks.push(m[1].trim());
  }
  if (blocks.length === 0) return null;
  for (const block of blocks) {
    try {
      JSON.parse(block);
    } catch {
      return { valid: false, message: 'Invalid JSON-LD syntax detected.' };
    }
  }
  return { valid: true, message: 'Valid JSON-LD schema.' };
}

function formatTargetingLabel(targeting) {
  const mode = targeting?.mode || 'all';
  const paths = Array.isArray(targeting?.paths) ? targeting.paths : [];
  if (mode === 'all' || paths.length === 0) {
    return { primary: 'All Pages', detail: '' };
  }
  const verb = mode === 'include' ? 'Only' : 'Except';
  return {
    primary: `${verb} ${paths.length} ${paths.length === 1 ? 'Page' : 'Pages'}`,
    detail: paths.join(', '),
  };
}

const INITIAL_CUSTOM_FORM = {
  name: '',
  placement: 'head',
  priority: 100,
  code: '',
  status: 'published',
  isActive: true,
  targetingMode: 'all',
  targetingPathsText: '',
  notes: '',
};

const INITIAL_GTM_FORM = {
  gtmId: '',
  namePrefix: 'Google Tag Manager',
  includeBodyNoscript: true,
  priority: 10,
  status: 'published',
  isActive: true,
  targetingMode: 'all',
  targetingPathsText: '',
  notes: '',
};

export default function TagManager() {
  const { admin } = useAdminAuth();
  const canEdit = admin?.role === 'super_admin' || admin?.role === 'admin';

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    published: 0,
    draft: 0,
    activePublished: 0,
    head: 0,
    body: 0,
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [placementFilter, setPlacementFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  // Add / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('gtm'); // 'gtm' | 'custom'
  const [editingItem, setEditingItem] = useState(null);
  const [gtmForm, setGtmForm] = useState(INITIAL_GTM_FORM);
  const [customForm, setCustomForm] = useState(INITIAL_CUSTOM_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // View modal
  const [viewItem, setViewItem] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listTags({
        page,
        limit: 25,
        search,
        placement: placementFilter,
        status: statusFilter,
      });
      setItems(res.items || []);
      if (res.summary) setSummary(res.summary);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load tags.');
    } finally {
      setLoading(false);
    }
  }, [page, search, placementFilter, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const detectedPreviewIds = useMemo(
    () => detectIdsPreview(customForm.code),
    [customForm.code]
  );

  const jsonLdStatus = useMemo(
    () => validateJsonLd(customForm.code),
    [customForm.code]
  );

  const openCreateModal = (tab = 'gtm') => {
    setEditingItem(null);
    setModalTab(tab);
    setGtmForm(INITIAL_GTM_FORM);
    setCustomForm(INITIAL_CUSTOM_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setModalTab('custom');
    setCustomForm({
      name: item.name || '',
      placement: item.placement || 'head',
      priority: item.priority ?? 100,
      code: item.code || '',
      status: item.status || 'published',
      isActive: item.isActive !== false,
      targetingMode: item.targeting?.mode || 'all',
      targetingPathsText: (item.targeting?.paths || []).join('\n'),
      notes: item.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingItem(null);
    setFormError('');
  };

  const flashSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => {
      setSuccess((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const handleSubmitGtm = async (e) => {
    e.preventDefault();
    setFormError('');
    const normalizedId = gtmForm.gtmId.trim().toUpperCase();
    if (!GTM_ID_REGEX.test(normalizedId)) {
      setFormError('Please enter a valid GTM Container ID (e.g., GTM-5RBWJ3Z9).');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        gtmId: normalizedId,
        namePrefix: gtmForm.namePrefix.trim() || 'Google Tag Manager',
        includeBodyNoscript: gtmForm.includeBodyNoscript,
        priority: Number(gtmForm.priority) || 10,
        status: gtmForm.status,
        isActive: gtmForm.isActive,
        notes: gtmForm.notes.trim(),
        targeting: {
          mode: gtmForm.targetingMode,
          paths:
            gtmForm.targetingMode === 'all'
              ? []
              : gtmForm.targetingPathsText
                  .split(/[\n,]+/)
                  .map((p) => p.trim())
                  .filter(Boolean),
        },
      };
      const res = await createGtmContainer(payload);
      const count = Array.isArray(res.data) ? res.data.length : 1;
      setModalOpen(false);
      flashSuccess(
        `Added ${normalizedId} (${count} ${count === 1 ? 'snippet' : 'snippets'}).`
      );
      load();
    } catch (err) {
      setFormError(err.message || 'Failed to add GTM container.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitCustom = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!customForm.name.trim()) {
      setFormError('Script name is required.');
      return;
    }
    if (!customForm.code.trim()) {
      setFormError('Script / tag code is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: customForm.name.trim(),
        type: editingItem?.type || (detectIdsPreview(customForm.code).some((id) => id.startsWith('GTM-')) ? 'gtm' : 'custom'),
        placement: customForm.placement,
        priority: Number(customForm.priority) || 100,
        code: customForm.code.trim(),
        status: customForm.status,
        isActive: customForm.isActive,
        notes: customForm.notes.trim(),
        targeting: {
          mode: customForm.targetingMode,
          paths:
            customForm.targetingMode === 'all'
              ? []
              : customForm.targetingPathsText
                  .split(/[\n,]+/)
                  .map((p) => p.trim())
                  .filter(Boolean),
        },
      };

      if (editingItem) {
        await updateTag(editingItem._id, payload);
        flashSuccess(`Updated "${payload.name}".`);
      } else {
        await createTag(payload);
        flashSuccess(`Added "${payload.name}".`);
      }
      setModalOpen(false);
      setEditingItem(null);
      load();
    } catch (err) {
      setFormError(err.message || 'Failed to save tag script.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    if (!canEdit) return;
    setError('');
    setTogglingId(item._id);
    const nextVal = !item.isActive;
    // Optimistic UI update
    setItems((prev) =>
      prev.map((row) =>
        row._id === item._id ? { ...row, isActive: nextVal } : row
      )
    );
    try {
      await toggleTagActive(item._id, nextVal);
      load();
    } catch (err) {
      // Revert on failure
      setItems((prev) =>
        prev.map((row) =>
          row._id === item._id ? { ...row, isActive: item.isActive } : row
        )
      );
      setError(err.message || 'Failed to update tag status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleStatus = async (item) => {
    if (!canEdit) return;
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    setError('');
    try {
      await updateTag(item._id, { status: nextStatus });
      load();
    } catch (err) {
      setError(err.message || 'Failed to update publication status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTag(deleteTarget._id);
      flashSuccess(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.message || 'Failed to delete tag.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyCode = async (item) => {
    if (!item?.code) return;
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedId(item._id);
      setTimeout(() => setCopiedId((prev) => (prev === item._id ? null : prev)), 2000);
    } catch {
      // fallback ignored
    }
  };

  const applyPreset = (preset) => {
    setCustomForm((prev) => ({
      ...prev,
      name: preset.name,
      placement: preset.placement,
      code: preset.code,
    }));
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>GTM &amp; Custom Tag Manager</h1>
          <p className="admin-page-subtitle">
            Dynamically manage Google Tag Manager containers, analytics pixels, verification meta tags, and JSON-LD schema scripts across public pages.
          </p>
        </div>
        {canEdit && (
          <div className="admin-filter-group">
            <button
              type="button"
              className="admin-btn admin-btn-blue"
              onClick={() => openCreateModal('gtm')}
            >
              <Tag size={16} aria-hidden="true" />
              Add GTM Container
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={() => openCreateModal('custom')}
            >
              <Plus size={16} aria-hidden="true" />
              Add Custom Tag
            </button>
          </div>
        )}
      </div>

      {!canEdit && (
        <div className="admin-alert admin-alert-error">
          Read-only mode: only Administrators and Super Admins can add, edit, toggle, or delete tracking scripts.
        </div>
      )}
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="tag-stats-grid">
        <div className="tag-stat-card">
          <span className="tag-stat-label">Total Tags</span>
          <span className="tag-stat-value">{summary.total}</span>
        </div>
        <div className="tag-stat-card">
          <span className="tag-stat-label">Live &amp; Active</span>
          <span className="tag-stat-value tag-stat-value-green">
            {summary.activePublished}
          </span>
        </div>
        <div className="tag-stat-card">
          <span className="tag-stat-label">Head Scripts</span>
          <span className="tag-stat-value tag-stat-value-blue">
            {summary.head}
          </span>
        </div>
        <div className="tag-stat-card">
          <span className="tag-stat-label">Body Scripts</span>
          <span className="tag-stat-value">{summary.body}</span>
        </div>
      </div>

      <div className="admin-card">
        <div className="tag-toolbar">
          <div className="tag-search-wrap">
            <Search size={16} className="tag-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="admin-input tag-search-input"
              placeholder="Search by name, GTM ID, or note..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="tag-filter-selects">
            <select
              className="admin-select"
              aria-label="Filter by placement"
              value={placementFilter}
              onChange={(e) => {
                setPlacementFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Placements</option>
              <option value="head">Head</option>
              <option value="body_start">Body Start</option>
              <option value="body_end">Body End</option>
            </select>
            <select
              className="admin-select"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-skeleton" />
        ) : items.length === 0 ? (
          <div className="admin-empty">
            <p>No GTM or custom tags found.</p>
            {canEdit && (
              <div className="admin-filter-group" style={{ justifyContent: 'center', marginTop: '0.85rem' }}>
                <button
                  type="button"
                  className="admin-btn admin-btn-blue admin-btn-sm"
                  onClick={() => openCreateModal('gtm')}
                >
                  <Tag size={14} /> Add GTM Container
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary admin-btn-sm"
                  onClick={() => openCreateModal('custom')}
                >
                  <Plus size={14} /> Add Custom Tag
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Script Name</th>
                  <th>Placement</th>
                  <th>Detected Tag IDs</th>
                  <th>Targeting</th>
                  <th>Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const placementInfo =
                    PLACEMENT_META[item.placement] || PLACEMENT_META.head;
                  const targetInfo = formatTargetingLabel(item.targeting);
                  const detectedIds = Array.isArray(item.detectedIds)
                    ? item.detectedIds
                    : [];

                  return (
                    <tr key={item._id}>
                      <td>
                        <button
                          type="button"
                          className={`tag-status-pill ${
                            item.status === 'published'
                              ? 'tag-status-published'
                              : 'tag-status-draft'
                          }`}
                          disabled={!canEdit}
                          title={
                            canEdit
                              ? `Click to mark as ${
                                  item.status === 'published' ? 'Draft' : 'Published'
                                }`
                              : undefined
                          }
                          onClick={() => handleToggleStatus(item)}
                        >
                          {item.status === 'published' ? 'PUBLISHED' : 'DRAFT'}
                        </button>
                      </td>
                      <td>
                        <div className="tag-name-cell">{item.name}</div>
                        {item.notes && (
                          <div className="tag-note-sub">{item.notes}</div>
                        )}
                      </td>
                      <td>
                        <span
                          className={`tag-placement-pill ${placementInfo.className}`}
                        >
                          {placementInfo.label}
                        </span>
                      </td>
                      <td>
                        {detectedIds.length > 0 ? (
                          <div className="tag-id-list">
                            {detectedIds.map((id) => (
                              <span key={id} className="tag-id-chip">
                                {id}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="tag-custom-snippet-label">
                            Custom Snippet
                          </span>
                        )}
                      </td>
                      <td>
                        <div
                          className="tag-targeting-text"
                          title={targetInfo.detail || 'Runs on all public pages'}
                        >
                          {targetInfo.primary}
                        </div>
                        {targetInfo.detail && (
                          <div
                            className="tag-targeting-sub"
                            title={targetInfo.detail}
                          >
                            {targetInfo.detail}
                          </div>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(item.isActive)}
                          aria-label={`Toggle ${item.name} ${
                            item.isActive ? 'off' : 'on'
                          }`}
                          className={`tag-switch ${item.isActive ? 'active' : ''}`}
                          disabled={!canEdit || togglingId === item._id}
                          onClick={() => handleToggleActive(item)}
                        >
                          <span className="tag-switch-thumb" />
                        </button>
                      </td>
                      <td>
                        <div className="admin-table-actions">
                          <button
                            type="button"
                            className="tag-action-btn"
                            title="View snippet"
                            aria-label={`View ${item.name}`}
                            onClick={() => setViewItem(item)}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            className="tag-action-btn"
                            title="Edit tag"
                            aria-label={`Edit ${item.name}`}
                            disabled={!canEdit}
                            onClick={() => openEditModal(item)}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            className="tag-action-btn tag-action-btn-danger"
                            title="Delete tag"
                            aria-label={`Delete ${item.name}`}
                            disabled={!canEdit}
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="admin-modal admin-modal-lg">
            <div className="admin-modal-head">
              <h2>
                {editingItem
                  ? `Edit Tag: ${editingItem.name}`
                  : modalTab === 'gtm'
                    ? 'Add Google Tag Manager Container'
                    : 'Add Custom Tag / Script'}
              </h2>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label="Close dialog"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={16} />
              </button>
            </div>

            {!editingItem && (
              <div className="admin-tabs">
                <button
                  type="button"
                  className={`admin-tab ${modalTab === 'gtm' ? 'active' : ''}`}
                  onClick={() => {
                    setModalTab('gtm');
                    setFormError('');
                  }}
                >
                  <Tag size={15} />
                  Google Tag Manager (GTM)
                </button>
                <button
                  type="button"
                  className={`admin-tab ${modalTab === 'custom' ? 'active' : ''}`}
                  onClick={() => {
                    setModalTab('custom');
                    setFormError('');
                  }}
                >
                  <Code2 size={15} />
                  Custom Script / Tag
                </button>
              </div>
            )}

            {formError && (
              <div className="admin-alert admin-alert-error">{formError}</div>
            )}

            {!editingItem && modalTab === 'gtm' ? (
              <form onSubmit={handleSubmitGtm}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-label">GTM Container ID *</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="GTM-5RBWJ3Z9"
                      value={gtmForm.gtmId}
                      onChange={(e) =>
                        setGtmForm({ ...gtmForm, gtmId: e.target.value })
                      }
                      required
                    />
                    <span className="tag-inline-hint">
                      Found in your Google Tag Manager workspace header.
                    </span>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Label Prefix</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Google Tag Manager"
                      value={gtmForm.namePrefix}
                      onChange={(e) =>
                        setGtmForm({ ...gtmForm, namePrefix: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Status</label>
                    <select
                      className="admin-select"
                      value={gtmForm.status}
                      onChange={(e) =>
                        setGtmForm({ ...gtmForm, status: e.target.value })
                      }
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Priority (lower loads first)</label>
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      className="admin-input"
                      value={gtmForm.priority}
                      onChange={(e) =>
                        setGtmForm({ ...gtmForm, priority: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Page Targeting</label>
                    <select
                      className="admin-select"
                      value={gtmForm.targetingMode}
                      onChange={(e) =>
                        setGtmForm({ ...gtmForm, targetingMode: e.target.value })
                      }
                    >
                      <option value="all">All Public Pages</option>
                      <option value="include">Only Specific Pages</option>
                      <option value="exclude">Exclude Specific Pages</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Options</label>
                    <div className="admin-checkbox-row">
                      <label className="admin-checkbox-label">
                        <input
                          type="checkbox"
                          checked={gtmForm.isActive}
                          onChange={(e) =>
                            setGtmForm({ ...gtmForm, isActive: e.target.checked })
                          }
                        />
                        <span>Active</span>
                      </label>
                      <label className="admin-checkbox-label">
                        <input
                          type="checkbox"
                          checked={gtmForm.includeBodyNoscript}
                          onChange={(e) =>
                            setGtmForm({
                              ...gtmForm,
                              includeBodyNoscript: e.target.checked,
                            })
                          }
                        />
                        <span>Include Body &lt;noscript&gt;</span>
                      </label>
                    </div>
                  </div>
                  {gtmForm.targetingMode !== 'all' && (
                    <div className="admin-field admin-field-full">
                      <label className="admin-label">
                        Target Paths (one per line or comma-separated)
                      </label>
                      <textarea
                        className="admin-textarea"
                        placeholder={'/thank-you/\n/contact-us/\n/blogs/*'}
                        value={gtmForm.targetingPathsText}
                        onChange={(e) =>
                          setGtmForm({
                            ...gtmForm,
                            targetingPathsText: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Notes (optional)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g., Main marketing GTM container"
                      value={gtmForm.notes}
                      onChange={(e) =>
                        setGtmForm({ ...gtmForm, notes: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">
                      Generated &lt;head&gt; Snippet Preview
                    </label>
                    <pre className="tag-code-pre">
                      {buildGtmHeadPreview(gtmForm.gtmId)}
                    </pre>
                  </div>
                  {gtmForm.includeBodyNoscript && (
                    <div className="admin-field admin-field-full">
                      <label className="admin-label">
                        Generated &lt;body&gt; Start &lt;noscript&gt; Preview
                      </label>
                      <pre className="tag-code-pre">
                        {buildGtmBodyPreview(gtmForm.gtmId)}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-btn admin-btn-blue"
                    disabled={saving}
                  >
                    <Tag size={15} aria-hidden="true" />
                    {saving ? 'Installing...' : 'Install GTM Container'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmitCustom}>
                {!editingItem && (
                  <div className="admin-field" style={{ marginBottom: '1rem' }}>
                    <label className="admin-label">Quick Templates (optional)</label>
                    <div className="tag-presets-row">
                      {CUSTOM_PRESETS.map((preset) => (
                        <button
                          key={preset.key}
                          type="button"
                          className="tag-preset-btn"
                          onClick={() => applyPreset(preset)}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-label">Script Name *</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g., Clarity tag or Organization Schema"
                      value={customForm.name}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Placement *</label>
                    <select
                      className="admin-select"
                      value={customForm.placement}
                      onChange={(e) =>
                        setCustomForm({
                          ...customForm,
                          placement: e.target.value,
                        })
                      }
                    >
                      <option value="head">HEAD — Inside &lt;head&gt;</option>
                      <option value="body_start">
                        BODY START — Right after &lt;body&gt;
                      </option>
                      <option value="body_end">
                        BODY END — Right before &lt;/body&gt;
                      </option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Status</label>
                    <select
                      className="admin-select"
                      value={customForm.status}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, status: e.target.value })
                      }
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Priority (lower loads first)</label>
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      className="admin-input"
                      value={customForm.priority}
                      onChange={(e) =>
                        setCustomForm({
                          ...customForm,
                          priority: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Page Targeting</label>
                    <select
                      className="admin-select"
                      value={customForm.targetingMode}
                      onChange={(e) =>
                        setCustomForm({
                          ...customForm,
                          targetingMode: e.target.value,
                        })
                      }
                    >
                      <option value="all">All Public Pages</option>
                      <option value="include">Only Specific Pages</option>
                      <option value="exclude">Exclude Specific Pages</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Active State</label>
                    <div className="admin-checkbox-row">
                      <label className="admin-checkbox-label">
                        <input
                          type="checkbox"
                          checked={customForm.isActive}
                          onChange={(e) =>
                            setCustomForm({
                              ...customForm,
                              isActive: e.target.checked,
                            })
                          }
                        />
                        <span>Active (inject when published)</span>
                      </label>
                    </div>
                  </div>
                  {customForm.targetingMode !== 'all' && (
                    <div className="admin-field admin-field-full">
                      <label className="admin-label">
                        Target Paths (one per line or comma-separated)
                      </label>
                      <textarea
                        className="admin-textarea"
                        placeholder={'/thank-you/\n/contact-us/\n/blogs/*'}
                        value={customForm.targetingPathsText}
                        onChange={(e) =>
                          setCustomForm({
                            ...customForm,
                            targetingPathsText: e.target.value,
                          })
                        }
                      />
                      <span className="tag-inline-hint">
                        Supports exact paths like <code>/thank-you/</code> or wildcards like <code>/blogs/*</code>. Admin pages are always excluded.
                      </span>
                    </div>
                  )}
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">
                      HTML / Script / Schema Snippet *
                    </label>
                    <textarea
                      className="tag-code-textarea"
                      spellCheck="false"
                      placeholder="Paste <script>, <noscript>, <meta>, or <script type='application/ld+json'> snippet here..."
                      value={customForm.code}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, code: e.target.value })
                      }
                      required
                    />
                    <div className="tag-preview-meta">
                      {detectedPreviewIds.length > 0 ? (
                        <>
                          <span className="tag-inline-hint">Detected:</span>
                          {detectedPreviewIds.map((id) => (
                            <span key={id} className="tag-id-chip">
                              {id}
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="tag-inline-hint">
                          Detected ID: Custom Snippet
                        </span>
                      )}
                      {jsonLdStatus && (
                        <span
                          className={`tag-inline-hint ${
                            jsonLdStatus.valid ? 'tag-json-ok' : 'tag-json-warn'
                          }`}
                        >
                          {jsonLdStatus.message}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="admin-field admin-field-full">
                    <label className="admin-label">Notes (optional)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g., Added for conversion tracking or SEO schema"
                      value={customForm.notes}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, notes: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-btn admin-btn-primary"
                    disabled={saving}
                  >
                    <Plus size={15} aria-hidden="true" />
                    {saving
                      ? 'Saving...'
                      : editingItem
                        ? 'Update Tag'
                        : 'Save Tag'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* View Snippet Modal */}
      {viewItem && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewItem(null);
          }}
        >
          <div className="admin-modal admin-modal-lg">
            <div className="admin-modal-head">
              <h2>{viewItem.name}</h2>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label="Close dialog"
                onClick={() => setViewItem(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="tag-meta-grid">
              <div className="tag-meta-item">
                <span className="tag-meta-label">Status &amp; Active</span>
                <span>
                  {viewItem.status === 'published' ? 'Published' : 'Draft'} •{' '}
                  {viewItem.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="tag-meta-item">
                <span className="tag-meta-label">Placement &amp; Priority</span>
                <span>
                  {(PLACEMENT_META[viewItem.placement] || PLACEMENT_META.head).label} • Priority {viewItem.priority ?? 100}
                </span>
              </div>
              <div className="tag-meta-item">
                <span className="tag-meta-label">Detected Tag IDs</span>
                <div>
                  {viewItem.detectedIds?.length ? (
                    <div className="tag-id-list">
                      {viewItem.detectedIds.map((id) => (
                        <span key={id} className="tag-id-chip">
                          {id}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="tag-custom-snippet-label">
                      Custom Snippet
                    </span>
                  )}
                </div>
              </div>
              <div className="tag-meta-item">
                <span className="tag-meta-label">Targeting</span>
                <span>
                  {formatTargetingLabel(viewItem.targeting).primary}
                  {viewItem.targeting?.paths?.length
                    ? ` (${viewItem.targeting.paths.join(', ')})`
                    : ''}
                </span>
              </div>
              {viewItem.notes && (
                <div className="tag-meta-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="tag-meta-label">Notes</span>
                  <span>{viewItem.notes}</span>
                </div>
              )}
            </div>

            <div className="admin-field">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <label className="admin-label">Injected Code Snippet</label>
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() => handleCopyCode(viewItem)}
                >
                  {copiedId === viewItem._id ? (
                    <>
                      <Check size={14} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copy Snippet
                    </>
                  )}
                </button>
              </div>
              <pre className="tag-code-pre">{viewItem.code}</pre>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setViewItem(null)}
              >
                Close
              </button>
              {canEdit && (
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() => {
                    const target = viewItem;
                    setViewItem(null);
                    openEditModal(target);
                  }}
                >
                  <Edit2 size={14} /> Edit Tag
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Tag Script"
        message={`Delete "${deleteTarget?.name}"? This will immediately stop injecting it on public pages.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
