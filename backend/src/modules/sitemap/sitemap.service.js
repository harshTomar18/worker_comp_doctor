import { Blog } from '../../models/Blog.js';
import { Category } from '../../models/Category.js';
import { LocationPage } from '../../models/LocationPage.js';
import { SitemapEntry } from '../../models/SitemapEntry.js';
import { cleanString } from '../../utils/sanitize.js';

const CORE_ROUTES = [
  { path: '/', label: 'Home', priority: 1.0, changefreq: 'weekly' },
  { path: '/about-us/', label: 'About Us', priority: 0.8, changefreq: 'monthly' },
  { path: '/provider-network/', label: 'Provider Network', priority: 0.9, changefreq: 'weekly' },
  { path: '/specialty/', label: 'Medical Specialties', priority: 0.8, changefreq: 'monthly' },
  { path: '/blogs/', label: 'Blogs', priority: 0.8, changefreq: 'weekly' },
  { path: '/contact-us/', label: 'Contact Us', priority: 0.7, changefreq: 'monthly' },
  {
    path: '/request-an-appointment/',
    label: 'Request An Appointment',
    priority: 0.8,
    changefreq: 'monthly',
  },
  {
    path: '/for-doctors/',
    label: 'For Doctors & Clinics',
    priority: 0.8,
    changefreq: 'monthly',
  },
];

function normalizePath(raw = '') {
  let p = cleanString(raw);
  if (!p) return '/';
  if (!p.startsWith('/')) p = `/${p}`;
  if (p !== '/' && !p.endsWith('/')) p = `${p}/`;
  return p;
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function getMergedSitemapEntries() {
  const [savedEntries, locationPages, blogs, categories] = await Promise.all([
    SitemapEntry.find().lean(),
    LocationPage.find({ status: 'published', isActive: true })
      .select('name slug path updatedAt')
      .lean(),
    Blog.find({ status: 'published' })
      .select('title slug updatedAt publishedAt')
      .lean(),
    Category.find().select('name slug updatedAt').lean(),
  ]);

  const savedByPath = new Map(savedEntries.map((e) => [normalizePath(e.path), e]));
  const mergedMap = new Map();

  const addEntry = (rawPath, defaults) => {
    const p = normalizePath(rawPath);
    const saved = savedByPath.get(p);
    mergedMap.set(p, {
      _id: saved?._id || null,
      path: p,
      source: saved?.source || defaults.source,
      label: saved?.label || defaults.label,
      changefreq: saved?.changefreq || defaults.changefreq,
      priority: saved?.priority ?? defaults.priority,
      isActive: saved ? saved.isActive : true,
      lastmod: saved?.lastmod || defaults.lastmod || new Date(),
      isCustom: saved?.source === 'custom',
    });
  };

  for (const core of CORE_ROUTES) {
    addEntry(core.path, { source: 'core', ...core });
  }

  for (const loc of locationPages) {
    addEntry(loc.path || `/${loc.slug}/`, {
      source: 'location',
      label: `Location: ${loc.name}`,
      priority: 0.9,
      changefreq: 'weekly',
      lastmod: loc.updatedAt,
    });
  }

  for (const blog of blogs) {
    addEntry(`/${blog.slug}/`, {
      source: 'blog',
      label: blog.title,
      priority: 0.7,
      changefreq: 'monthly',
      lastmod: blog.updatedAt || blog.publishedAt,
    });
  }

  for (const cat of categories) {
    addEntry(`/category/${cat.slug}/`, {
      source: 'category',
      label: `Category: ${cat.name}`,
      priority: 0.6,
      changefreq: 'weekly',
      lastmod: cat.updatedAt,
    });
  }

  for (const saved of savedEntries) {
    const p = normalizePath(saved.path);
    if (!mergedMap.has(p)) {
      mergedMap.set(p, {
        _id: saved._id,
        path: p,
        source: saved.source || 'custom',
        label: saved.label || p,
        changefreq: saved.changefreq || 'weekly',
        priority: saved.priority ?? 0.7,
        isActive: saved.isActive !== false,
        lastmod: saved.lastmod || saved.updatedAt || new Date(),
        isCustom: true,
      });
    }
  }

  return Array.from(mergedMap.values());
}

export async function generateSitemapXml(siteUrl) {
  const base = String(siteUrl || 'https://workerscompdoctorsnearme.com').replace(
    /\/+$/,
    ''
  );
  const entries = (await getMergedSitemapEntries()).filter((e) => e.isActive);

  const urlsXml = entries
    .map((e) => {
      const loc = `${base}${e.path}`;
      const lastmod = new Date(e.lastmod || Date.now()).toISOString().split('T')[0];
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${escapeXml(e.changefreq)}</changefreq>\n    <priority>${Number(e.priority).toFixed(1)}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
}

export async function generateLlmsTxt(siteUrl) {
  const base = String(siteUrl || 'https://workerscompdoctorsnearme.com').replace(
    /\/+$/,
    ''
  );
  const entries = (await getMergedSitemapEntries()).filter((e) => e.isActive);
  const groups = {
    core: [],
    location: [],
    blog: [],
    category: [],
    custom: [],
  };
  for (const e of entries) {
    (groups[e.source] || groups.custom).push(
      `- [${e.label || e.path}](${base}${e.path})`
    );
  }
  const sections = [
    '# WorkersCompDoctorsNearMe.com',
    '',
    '> Connecting injured workers across New York with board-certified Workers\' Compensation orthopedic surgeons, pain management doctors, chiropractors, and physical therapists.',
    '',
    '## Core Pages',
    ...groups.core,
    '',
    '## Location Pages',
    ...groups.location,
    '',
    '## Blog Guides',
    ...groups.blog,
    '',
    ...(groups.category.length ? ['## Blog Categories', ...groups.category, ''] : []),
    ...(groups.custom.length ? ['## Additional Pages', ...groups.custom, ''] : []),
    '## Sitemap',
    `- [XML Sitemap](${base}/sitemap.xml)`,
    '',
  ];
  return sections.join('\n');
}

export async function upsertSitemapEntry(payload = {}) {
  const path = normalizePath(payload.path);
  const doc = await SitemapEntry.findOneAndUpdate(
    { path },
    {
      path,
      source: payload.source || 'custom',
      label: cleanString(payload.label || path),
      changefreq: payload.changefreq || 'weekly',
      priority:
        payload.priority !== undefined ? Math.min(Math.max(Number(payload.priority), 0), 1) : 0.8,
      isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
      lastmod: new Date(),
    },
    { upsert: true, new: true, runValidators: true }
  ).lean();
  return doc;
}

export async function updateSitemapEntry(id, payload = {}) {
  const update = { lastmod: new Date() };
  if (payload.path !== undefined) update.path = normalizePath(payload.path);
  if (payload.label !== undefined) update.label = cleanString(payload.label);
  if (payload.changefreq !== undefined) update.changefreq = payload.changefreq;
  if (payload.priority !== undefined) {
    update.priority = Math.min(Math.max(Number(payload.priority), 0), 1);
  }
  if (payload.isActive !== undefined) update.isActive = Boolean(payload.isActive);

  const doc = await SitemapEntry.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  }).lean();
  if (!doc) {
    const err = new Error('Sitemap entry not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function deleteSitemapEntry(id) {
  const doc = await SitemapEntry.findByIdAndDelete(id).lean();
  if (!doc) {
    const err = new Error('Sitemap entry not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
