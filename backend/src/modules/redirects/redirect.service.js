import { Redirect } from '../../models/Redirect.js';
import { cleanString } from '../../utils/sanitize.js';

function normalizeFromPath(raw = '') {
  let p = cleanString(raw).split('?')[0];
  if (!p) return '/';
  if (!p.startsWith('/')) p = `/${p}`;
  if (p !== '/' && !p.endsWith('/') && !/\.[a-z0-9]{1,8}$/i.test(p)) {
    p = `${p}/`;
  }
  return p;
}

function normalizeToPath(raw = '') {
  const val = cleanString(raw);
  if (!val) return '/';
  if (/^https?:\/\//i.test(val)) return val;
  return val.startsWith('/') ? val : `/${val}`;
}

export async function listRedirects({ page = 1, limit = 50, search = '', status = 'all' }) {
  const filter = {};
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ fromPath: rx }, { toPath: rx }, { notes: rx }];
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    Redirect.find(filter).sort({ updatedAt: -1, createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Redirect.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
}

export async function createRedirect(payload = {}) {
  const fromPath = normalizeFromPath(payload.fromPath);
  const toPath = normalizeToPath(payload.toPath);
  if (!fromPath || !toPath || fromPath === toPath) {
    const err = new Error('Valid From Path and different To Path are required.');
    err.statusCode = 400;
    throw err;
  }
  return Redirect.create({
    fromPath,
    toPath,
    statusCode: Number(payload.statusCode) === 302 ? 302 : 301,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
    notes: cleanString(payload.notes || ''),
  });
}

export async function updateRedirect(id, payload = {}) {
  const update = {};
  if (payload.fromPath !== undefined) update.fromPath = normalizeFromPath(payload.fromPath);
  if (payload.toPath !== undefined) update.toPath = normalizeToPath(payload.toPath);
  if (payload.statusCode !== undefined) {
    update.statusCode = Number(payload.statusCode) === 302 ? 302 : 301;
  }
  if (payload.isActive !== undefined) update.isActive = Boolean(payload.isActive);
  if (payload.notes !== undefined) update.notes = cleanString(payload.notes);

  if (update.fromPath && update.toPath && update.fromPath === update.toPath) {
    const err = new Error('From Path and To Path cannot be identical.');
    err.statusCode = 400;
    throw err;
  }

  const doc = await Redirect.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  }).lean();
  if (!doc) {
    const err = new Error('Redirect rule not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function deleteRedirect(id) {
  const doc = await Redirect.findByIdAndDelete(id).lean();
  if (!doc) {
    const err = new Error('Redirect rule not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function listPublicActiveRedirects() {
  return Redirect.find({ isActive: true })
    .select('fromPath toPath statusCode')
    .lean();
}

export async function findActiveRedirect(reqPath = '/') {
  const raw = String(reqPath || '/').split('?')[0];
  const withSlash = normalizeFromPath(raw);
  const candidates = raw === withSlash ? [raw] : [raw, withSlash];
  const rule = await Redirect.findOne({
    fromPath: { $in: candidates },
    isActive: true,
  }).lean();
  if (rule) {
    Redirect.updateOne({ _id: rule._id }, { $inc: { hits: 1 } }).catch(() => {});
  }
  return rule;
}
