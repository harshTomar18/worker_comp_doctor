import { PageContent } from '../../models/PageContent.js';
import { PAGE_CONTENT_DEFAULTS } from './pageContent.defaults.js';

function assertValidSlug(slug) {
  const key = String(slug || '').toLowerCase().trim();
  if (!PAGE_CONTENT_DEFAULTS[key]) {
    const err = new Error('Page slug must be "home", "about", or "specialty".');
    err.statusCode = 400;
    throw err;
  }
  return key;
}

function mergeWithDefaults(defaults, stored = {}) {
  if (!stored || typeof stored !== 'object') return defaults;
  const merged = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const defVal = defaults[key];
    const curVal = stored[key];
    if (curVal === undefined || curVal === null) continue;
    if (Array.isArray(defVal)) {
      merged[key] = Array.isArray(curVal) ? curVal : defVal;
    } else if (typeof defVal === 'object') {
      merged[key] = mergeWithDefaults(defVal, curVal);
    } else {
      merged[key] = curVal;
    }
  }
  return merged;
}

export async function ensurePageContentSeeded() {
  for (const [slug, data] of Object.entries(PAGE_CONTENT_DEFAULTS)) {
    const exists = await PageContent.findOne({ slug }).select('_id').lean();
    if (!exists) {
      await PageContent.create({ slug, data, updatedBy: 'system-seed' });
    }
  }
}

export async function getPageContentBySlug(rawSlug) {
  const slug = assertValidSlug(rawSlug);
  const defaults = PAGE_CONTENT_DEFAULTS[slug];
  let doc = await PageContent.findOne({ slug }).lean();
  if (!doc) {
    doc = await PageContent.create({ slug, data: defaults, updatedBy: 'system-seed' });
    doc = doc.toObject();
  }
  return {
    slug,
    data: mergeWithDefaults(defaults, doc.data),
    updatedAt: doc.updatedAt,
    updatedBy: doc.updatedBy || '',
  };
}

export async function updatePageContentBySlug(rawSlug, payload = {}, updatedBy = '') {
  const slug = assertValidSlug(rawSlug);
  const defaults = PAGE_CONTENT_DEFAULTS[slug];
  const incomingData = payload?.data && typeof payload.data === 'object' ? payload.data : payload;
  const sanitizedData = mergeWithDefaults(defaults, incomingData);

  const updated = await PageContent.findOneAndUpdate(
    { slug },
    { $set: { data: sanitizedData, updatedBy: String(updatedBy || '') } },
    { new: true, upsert: true }
  ).lean();

  return {
    slug,
    data: updated.data,
    updatedAt: updated.updatedAt,
    updatedBy: updated.updatedBy || '',
  };
}
