import { TagScript } from '../../models/TagScript.js';
import { cleanString } from '../../utils/sanitize.js';
import {
  buildGtmBodySnippet,
  buildGtmHeadSnippet,
  detectTagIds,
  isValidGtmId,
  matchesTargeting,
  normalizeGtmId,
  parseTargetingPaths,
} from './tag.utils.js';

const VALID_PLACEMENTS = new Set(['head', 'body_start', 'body_end']);
const VALID_STATUSES = new Set(['published', 'draft']);
const VALID_TYPES = new Set(['gtm', 'custom']);
const VALID_TARGETING_MODES = new Set(['all', 'include', 'exclude']);

const CACHE_TTL_MS = 60 * 1000;
let cachedActiveTags = null;
let cacheTimestamp = 0;

export function invalidateTagCache() {
  cachedActiveTags = null;
  cacheTimestamp = 0;
}

function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTargeting(input) {
  const mode = VALID_TARGETING_MODES.has(input?.mode) ? input.mode : 'all';
  const paths = mode === 'all' ? [] : parseTargetingPaths(input?.paths);
  return { mode, paths };
}

function buildPriority(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 100;
  return Math.max(0, Math.min(9999, Math.round(num)));
}

export async function listTags({
  page = 1,
  limit = 50,
  search = '',
  placement = 'all',
  status = 'all',
  type = 'all',
} = {}) {
  const filter = {};
  if (placement && placement !== 'all' && VALID_PLACEMENTS.has(placement)) {
    filter.placement = placement;
  }
  if (status && status !== 'all' && VALID_STATUSES.has(status)) {
    filter.status = status;
  }
  if (type && type !== 'all' && VALID_TYPES.has(type)) {
    filter.type = type;
  }
  if (search && String(search).trim()) {
    const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [
      { name: rx },
      { gtmId: rx },
      { detectedIds: rx },
      { notes: rx },
    ];
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [items, total, summaryAgg] = await Promise.all([
    TagScript.find(filter)
      .sort({ priority: 1, updatedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    TagScript.countDocuments(filter),
    TagScript.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          published: {
            $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] },
          },
          draft: {
            $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] },
          },
          activePublished: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$isActive', true] },
                    { $eq: ['$status', 'published'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          head: {
            $sum: { $cond: [{ $eq: ['$placement', 'head'] }, 1, 0] },
          },
          body: {
            $sum: {
              $cond: [{ $in: ['$placement', ['body_start', 'body_end']] }, 1, 0],
            },
          },
        },
      },
    ]),
  ]);

  const summary = summaryAgg[0] || {
    total: 0,
    published: 0,
    draft: 0,
    activePublished: 0,
    head: 0,
    body: 0,
  };
  delete summary._id;

  return {
    items,
    summary,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
}

export async function getTagById(id) {
  const doc = await TagScript.findById(id).lean();
  if (!doc) {
    const err = new Error('Tag script not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function createTag(payload = {}, adminId = null) {
  const name = cleanString(payload.name);
  if (!name) {
    const err = new Error('Script name is required.');
    err.statusCode = 400;
    throw err;
  }

  const type = VALID_TYPES.has(payload.type) ? payload.type : 'custom';
  const placement = VALID_PLACEMENTS.has(payload.placement)
    ? payload.placement
    : 'head';
  const status = VALID_STATUSES.has(payload.status) ? payload.status : 'published';
  const isActive = payload.isActive !== undefined ? Boolean(payload.isActive) : true;
  const gtmId = normalizeGtmId(payload.gtmId);

  let code = typeof payload.code === 'string' ? payload.code.trim() : '';
  if (type === 'gtm' && gtmId && !code) {
    if (!isValidGtmId(gtmId)) {
      const err = new Error('Please enter a valid GTM ID (e.g., GTM-XXXXXXX).');
      err.statusCode = 400;
      throw err;
    }
    code =
      placement === 'head'
        ? buildGtmHeadSnippet(gtmId)
        : buildGtmBodySnippet(gtmId);
  }

  if (!code) {
    const err = new Error('Script / tag code is required.');
    err.statusCode = 400;
    throw err;
  }

  const detectedIds = detectTagIds(code, gtmId);
  const resolvedGtmId =
    gtmId || detectedIds.find((id) => id.startsWith('GTM-')) || '';

  const doc = await TagScript.create({
    name,
    type: resolvedGtmId && type === 'gtm' ? 'gtm' : type,
    gtmId: resolvedGtmId,
    placement,
    code,
    detectedIds,
    targeting: normalizeTargeting(payload.targeting),
    status,
    isActive,
    priority: buildPriority(payload.priority),
    notes: cleanString(payload.notes || ''),
    createdBy: adminId || null,
    updatedBy: adminId || null,
  });

  invalidateTagCache();
  return doc.toObject();
}

export async function createGtmContainer(payload = {}, adminId = null) {
  const gtmId = normalizeGtmId(payload.gtmId);
  if (!isValidGtmId(gtmId)) {
    const err = new Error('Please enter a valid GTM Container ID (e.g., GTM-5RBWJ3Z9).');
    err.statusCode = 400;
    throw err;
  }

  const namePrefix = cleanString(payload.namePrefix) || 'Google Tag Manager';
  const includeBody =
    payload.includeBodyNoscript !== undefined
      ? Boolean(payload.includeBodyNoscript)
      : true;
  const status = VALID_STATUSES.has(payload.status) ? payload.status : 'published';
  const isActive = payload.isActive !== undefined ? Boolean(payload.isActive) : true;
  const targeting = normalizeTargeting(payload.targeting);
  const notes = cleanString(payload.notes || '');
  const priority = buildPriority(payload.priority ?? 10);

  const headDoc = {
    name: `${namePrefix} (Head)`,
    type: 'gtm',
    gtmId,
    placement: 'head',
    code: buildGtmHeadSnippet(gtmId),
    detectedIds: [gtmId],
    targeting,
    status,
    isActive,
    priority,
    notes,
    createdBy: adminId || null,
    updatedBy: adminId || null,
  };

  const docsToCreate = [headDoc];
  if (includeBody) {
    docsToCreate.push({
      name: `${namePrefix} (Body)`,
      type: 'gtm',
      gtmId,
      placement: 'body_start',
      code: buildGtmBodySnippet(gtmId),
      detectedIds: [gtmId],
      targeting,
      status,
      isActive,
      priority,
      notes,
      createdBy: adminId || null,
      updatedBy: adminId || null,
    });
  }

  const created = await TagScript.insertMany(docsToCreate);
  invalidateTagCache();
  return created.map((d) => d.toObject());
}

export async function updateTag(id, payload = {}, adminId = null) {
  const existing = await TagScript.findById(id);
  if (!existing) {
    const err = new Error('Tag script not found.');
    err.statusCode = 404;
    throw err;
  }

  if (payload.name !== undefined) {
    const name = cleanString(payload.name);
    if (!name) {
      const err = new Error('Script name cannot be empty.');
      err.statusCode = 400;
      throw err;
    }
    existing.name = name;
  }

  if (payload.type !== undefined && VALID_TYPES.has(payload.type)) {
    existing.type = payload.type;
  }

  if (payload.placement !== undefined && VALID_PLACEMENTS.has(payload.placement)) {
    existing.placement = payload.placement;
  }

  if (payload.status !== undefined && VALID_STATUSES.has(payload.status)) {
    existing.status = payload.status;
  }

  if (payload.isActive !== undefined) {
    existing.isActive = Boolean(payload.isActive);
  }

  if (payload.priority !== undefined) {
    existing.priority = buildPriority(payload.priority);
  }

  if (payload.notes !== undefined) {
    existing.notes = cleanString(payload.notes);
  }

  if (payload.targeting !== undefined) {
    existing.targeting = normalizeTargeting(payload.targeting);
  }

  if (payload.gtmId !== undefined) {
    const gtmId = normalizeGtmId(payload.gtmId);
    if (gtmId && !isValidGtmId(gtmId)) {
      const err = new Error('Please enter a valid GTM ID (e.g., GTM-XXXXXXX).');
      err.statusCode = 400;
      throw err;
    }
    existing.gtmId = gtmId;
  }

  if (payload.code !== undefined) {
    const code = typeof payload.code === 'string' ? payload.code.trim() : '';
    if (!code) {
      const err = new Error('Script / tag code cannot be empty.');
      err.statusCode = 400;
      throw err;
    }
    existing.code = code;
  }

  existing.detectedIds = detectTagIds(existing.code, existing.gtmId);
  if (!existing.gtmId) {
    existing.gtmId =
      existing.detectedIds.find((tid) => tid.startsWith('GTM-')) || '';
  }
  existing.updatedBy = adminId || existing.updatedBy;

  await existing.save();
  invalidateTagCache();
  return existing.toObject();
}

export async function toggleTagActive(id, isActive, adminId = null) {
  const existing = await TagScript.findById(id);
  if (!existing) {
    const err = new Error('Tag script not found.');
    err.statusCode = 404;
    throw err;
  }
  existing.isActive =
    typeof isActive === 'boolean' ? isActive : !existing.isActive;
  existing.updatedBy = adminId || existing.updatedBy;
  await existing.save();
  invalidateTagCache();
  return existing.toObject();
}

export async function deleteTag(id) {
  const doc = await TagScript.findByIdAndDelete(id).lean();
  if (!doc) {
    const err = new Error('Tag script not found.');
    err.statusCode = 404;
    throw err;
  }
  invalidateTagCache();
  return doc;
}

export async function listPublicActiveTags() {
  const now = Date.now();
  if (cachedActiveTags && now - cacheTimestamp < CACHE_TTL_MS) {
    return cachedActiveTags;
  }

  const tags = await TagScript.find({
    isActive: true,
    status: 'published',
  })
    .sort({ priority: 1, createdAt: 1 })
    .select('_id name type gtmId placement code targeting priority')
    .lean();

  cachedActiveTags = tags;
  cacheTimestamp = now;
  return tags;
}

export async function getRenderedTagsForPath(reqPath = '/') {
  const tags = await listPublicActiveTags();
  const buckets = {
    head: [],
    body_start: [],
    body_end: [],
    injectedIds: [],
  };

  for (const tag of tags) {
    if (!matchesTargeting(tag.targeting, reqPath)) continue;
    const id = String(tag._id);
    const wrapped = `<!-- wcd-tag:${id} -->\n${tag.code}\n<!-- /wcd-tag:${id} -->`;
    if (tag.placement === 'head') {
      buckets.head.push(wrapped);
    } else if (tag.placement === 'body_start') {
      buckets.body_start.push(wrapped);
    } else if (tag.placement === 'body_end') {
      buckets.body_end.push(wrapped);
    }
    buckets.injectedIds.push(id);
  }

  return buckets;
}
