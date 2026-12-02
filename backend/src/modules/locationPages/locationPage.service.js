import { LocationPage } from '../../models/LocationPage.js';
import { cleanString, slugify } from '../../utils/sanitize.js';

function normalizePayload(payload = {}) {
  const name = cleanString(payload.name);
  const slug = slugify(payload.slug || name);
  const path = cleanString(payload.path || (slug ? `/${slug}/` : ''));

  const out = {};
  if (payload.name !== undefined) out.name = name;
  if (payload.slug !== undefined || payload.name !== undefined) {
    if (slug) out.slug = slug;
  }
  if (payload.path !== undefined || slug) out.path = path;
  if (payload.city !== undefined) out.city = cleanString(payload.city);
  if (payload.state !== undefined) out.state = cleanString(payload.state);

  if (payload.hero !== undefined) {
    out.hero = {
      eyebrow: cleanString(payload.hero?.eyebrow || ''),
      title: cleanString(payload.hero?.title || ''),
      description: cleanString(payload.hero?.description || ''),
    };
  }
  if (Array.isArray(payload.trustBadges)) {
    out.trustBadges = payload.trustBadges.map((b) => cleanString(b)).filter(Boolean);
  }
  if (payload.networkHeading !== undefined) {
    out.networkHeading = cleanString(payload.networkHeading);
  }
  if (payload.networkDescription !== undefined) {
    out.networkDescription = cleanString(payload.networkDescription);
  }
  if (payload.about !== undefined) {
    out.about = {
      eyebrow: cleanString(payload.about?.eyebrow || ''),
      title: cleanString(payload.about?.title || ''),
      image: cleanString(payload.about?.image || ''),
      content: String(payload.about?.content || ''),
      paragraphs: Array.isArray(payload.about?.paragraphs)
        ? payload.about.paragraphs.map((p) => cleanString(p)).filter(Boolean)
        : [],
    };
  }
  if (payload.conditionsEyebrow !== undefined) {
    out.conditionsEyebrow = cleanString(payload.conditionsEyebrow);
  }
  if (payload.conditionsTitle !== undefined) {
    out.conditionsTitle = cleanString(payload.conditionsTitle);
  }
  if (Array.isArray(payload.conditions)) {
    out.conditions = payload.conditions
      .map((c) => ({
        title: cleanString(c?.title || ''),
        description: cleanString(c?.description || ''),
      }))
      .filter((c) => c.title || c.description);
  }
  if (payload.processEyebrow !== undefined) {
    out.processEyebrow = cleanString(payload.processEyebrow);
  }
  if (payload.processTitle !== undefined) {
    out.processTitle = cleanString(payload.processTitle);
  }
  if (Array.isArray(payload.steps)) {
    out.steps = payload.steps
      .map((s) => ({
        title: cleanString(s?.title || ''),
        description: cleanString(s?.description || ''),
      }))
      .filter((s) => s.title || s.description);
  }
  if (payload.faqTitle !== undefined) out.faqTitle = cleanString(payload.faqTitle);
  if (Array.isArray(payload.faqs)) {
    out.faqs = payload.faqs
      .map((f) => ({ q: cleanString(f?.q || ''), a: cleanString(f?.a || '') }))
      .filter((f) => f.q && f.a);
  }
  if (payload.ctaBanner !== undefined) {
    out.ctaBanner = {
      title: cleanString(payload.ctaBanner?.title || ''),
      description: cleanString(payload.ctaBanner?.description || ''),
    };
  }
  if (payload.internalLinksHeading !== undefined) {
    out.internalLinksHeading = cleanString(payload.internalLinksHeading);
  }
  if (Array.isArray(payload.internalLinks)) {
    out.internalLinks = payload.internalLinks
      .map((l) => ({
        label: cleanString(l?.label || ''),
        url: cleanString(l?.url || ''),
      }))
      .filter((l) => l.label && l.url);
  }
  if (payload.seo !== undefined) {
    const rawSchema = String(payload.seo?.schemaJson || '')
      .trim()
      .replace(/^<script[^>]*>/i, '')
      .replace(/<\/script>\s*$/i, '')
      .trim();
    out.seo = {
      title: cleanString(payload.seo?.title || ''),
      description: cleanString(payload.seo?.description || ''),
      keywords: cleanString(payload.seo?.keywords || ''),
      canonical: cleanString(payload.seo?.canonical || ''),
      robots: cleanString(payload.seo?.robots || 'index, follow'),
      schemaJson: rawSchema,
      autoGenerateSchema:
        payload.seo?.autoGenerateSchema !== undefined
          ? Boolean(payload.seo.autoGenerateSchema)
          : true,
    };
  }
  if (payload.status !== undefined) {
    out.status = payload.status === 'draft' ? 'draft' : 'published';
  }
  if (payload.isActive !== undefined) {
    out.isActive = Boolean(payload.isActive);
  }
  return out;
}

export async function listPublicLocationPages() {
  return LocationPage.find({ status: 'published', isActive: true })
    .sort({ name: 1 })
    .lean();
}

export async function getPublicLocationPageBySlug(slug) {
  const doc = await LocationPage.findOne({
    slug: cleanString(slug),
    status: 'published',
    isActive: true,
  }).lean();
  if (!doc) {
    const err = new Error('Location page not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function listAdminLocationPages({
  page = 1,
  limit = 20,
  search = '',
  status = 'all',
  location = 'all',
  visibility = 'all',
  sort = 'latest',
}) {
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (location && location !== 'all') filter.name = location;
  if (visibility === 'active') filter.isActive = true;
  if (visibility === 'inactive') filter.isActive = false;
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: rx }, { slug: rx }, { 'hero.title': rx }];
  }
  const sortSpec =
    sort === 'oldest'
      ? { createdAt: 1 }
      : sort === 'name'
        ? { name: 1 }
        : { updatedAt: -1, createdAt: -1 };
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    LocationPage.find(filter).sort(sortSpec).skip(skip).limit(safeLimit).lean(),
    LocationPage.countDocuments(filter),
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

export async function getAdminLocationPageById(id) {
  const doc = await LocationPage.findById(id).lean();
  if (!doc) {
    const err = new Error('Location page not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function createLocationPage(payload) {
  const data = normalizePayload(payload);
  if (!data.name || !data.slug) {
    const err = new Error('Location name and slug are required.');
    err.statusCode = 400;
    throw err;
  }
  return LocationPage.create(data);
}

export async function updateLocationPage(id, payload) {
  const data = normalizePayload(payload);
  const doc = await LocationPage.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();
  if (!doc) {
    const err = new Error('Location page not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function deleteLocationPage(id) {
  const doc = await LocationPage.findByIdAndDelete(id).lean();
  if (!doc) {
    const err = new Error('Location page not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
