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
  { path: '/locations/', label: 'Locations', priority: 0.8, changefreq: 'weekly' },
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

const SUB_SITEMAPS = [
  { key: 'pages', path: '/sitemap-pages.xml', sources: ['core', 'custom'] },
  { key: 'locations', path: '/sitemap-locations.xml', sources: ['location'] },
  { key: 'categories', path: '/sitemap-categories.xml', sources: ['category'] },
  { key: 'blogs', path: '/sitemap-blogs.xml', sources: ['blog'] },
];

function formatDate(d) {
  return new Date(d || Date.now()).toISOString().split('T')[0];
}

export function generateSitemapXsl() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>XML Sitemap — WorkersCompDoctorsNearMe.com</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            background: #f4f8fc;
            color: #1e344d;
            padding: 36px 16px;
          }
          .wrap {
            max-width: 1100px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(11, 37, 69, 0.08);
            border: 1px solid #d5e2ee;
            overflow: hidden;
          }
          .head {
            background: #0b2545;
            color: #ffffff;
            padding: 26px 30px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
          }
          .head h1 {
            font-size: 24px;
            font-weight: 700;
            letter-spacing: -0.01em;
            margin-bottom: 6px;
          }
          .head h1 .accent { color: #57b947; }
          .head p {
            font-size: 13.5px;
            color: rgba(255, 255, 255, 0.78);
          }
          .head-right {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .pill {
            background: #005eb8;
            color: #ffffff;
            padding: 8px 16px;
            border-radius: 999px;
            font-size: 13px;
            font-weight: 600;
            white-space: nowrap;
          }
          .back-link {
            color: rgba(255, 255, 255, 0.86);
            text-decoration: none;
            font-size: 13px;
            font-weight: 500;
            border: 1px solid rgba(255, 255, 255, 0.28);
            padding: 7px 14px;
            border-radius: 999px;
          }
          .back-link:hover { background: rgba(255, 255, 255, 0.1); }
          table { width: 100%; border-collapse: collapse; }
          th {
            text-align: left;
            padding: 13px 24px;
            font-size: 11.5px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #5a7188;
            background: #f8fbff;
            border-bottom: 1px solid #e4edf5;
          }
          td {
            padding: 15px 24px;
            font-size: 14px;
            border-bottom: 1px solid #eef4f9;
            color: #334e68;
          }
          tr:hover td { background: #f8fbff; }
          td.num { color: #829ab1; width: 64px; font-weight: 500; }
          td a {
            color: #005eb8;
            font-weight: 600;
            text-decoration: none;
            word-break: break-all;
          }
          td a:hover { text-decoration: underline; }
          .foot {
            padding: 16px 24px;
            text-align: center;
            font-size: 12.5px;
            color: #5a7188;
            background: #f8fbff;
          }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="head">
            <div>
              <h1>WorkersComp <span class="accent">Doctors</span> XML Sitemap</h1>
              <p>Search engine indexation &amp; URL discovery manifest. Click any link below to open in a new tab.</p>
            </div>
            <div class="head-right">
              <xsl:if test="s:urlset">
                <a class="back-link" href="/sitemap.xml">&#8592; All Sitemaps</a>
              </xsl:if>
              <span class="pill">
                <xsl:choose>
                  <xsl:when test="s:sitemapindex">
                    <xsl:value-of select="count(s:sitemapindex/s:sitemap)"/> Sub-Sitemaps
                  </xsl:when>
                  <xsl:otherwise>
                    <xsl:value-of select="count(s:urlset/s:url)"/> URLs
                  </xsl:otherwise>
                </xsl:choose>
              </span>
            </div>
          </div>

          <xsl:if test="s:sitemapindex">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Sitemap Location</th>
                  <th>Last Modified</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="s:sitemapindex/s:sitemap">
                  <tr>
                    <td class="num"><xsl:value-of select="position()"/></td>
                    <td>
                      <a href="{s:loc}" target="_blank" rel="noopener">
                        <xsl:value-of select="s:loc"/>
                      </a>
                    </td>
                    <td><xsl:value-of select="s:lastmod"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </xsl:if>

          <xsl:if test="s:urlset">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>URL</th>
                  <th>Priority</th>
                  <th>Change Freq</th>
                  <th>Last Modified</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="s:urlset/s:url">
                  <tr>
                    <td class="num"><xsl:value-of select="position()"/></td>
                    <td>
                      <a href="{s:loc}" target="_blank" rel="noopener">
                        <xsl:value-of select="s:loc"/>
                      </a>
                    </td>
                    <td><xsl:value-of select="s:priority"/></td>
                    <td><xsl:value-of select="s:changefreq"/></td>
                    <td><xsl:value-of select="s:lastmod"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </xsl:if>

          <div class="foot">
            Generated automatically by WorkersCompDoctorsNearMe.com. Formatted for both Googlebot indexing and human readability.
          </div>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`;
}

export async function generateSitemapXml(siteUrl) {
  const base = String(siteUrl || 'https://workerscompdoctorsnearme.com').replace(
    /\/+$/,
    ''
  );
  const entries = (await getMergedSitemapEntries()).filter((e) => e.isActive);

  const sitemapsXml = SUB_SITEMAPS.map((sub) => {
    const groupEntries = entries.filter((e) => sub.sources.includes(e.source));
    if (groupEntries.length === 0) return '';
    const latest = groupEntries.reduce((max, item) => {
      const t = new Date(item.lastmod || 0).getTime();
      return t > max ? t : max;
    }, 0);
    const lastmod = formatDate(latest || Date.now());
    return `  <sitemap>\n    <loc>${escapeXml(`${base}${sub.path}`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`;
  })
    .filter(Boolean)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapsXml}\n</sitemapindex>\n`;
}

export async function generateSubSitemapXml(type, siteUrl) {
  const sub = SUB_SITEMAPS.find((s) => s.key === String(type || '').toLowerCase());
  if (!sub) return null;

  const base = String(siteUrl || 'https://workerscompdoctorsnearme.com').replace(
    /\/+$/,
    ''
  );
  const entries = (await getMergedSitemapEntries()).filter(
    (e) => e.isActive && sub.sources.includes(e.source)
  );

  const urlsXml = entries
    .map((e) => {
      const loc = `${base}${e.path}`;
      const lastmod = formatDate(e.lastmod);
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${escapeXml(e.changefreq)}</changefreq>\n    <priority>${Number(e.priority).toFixed(1)}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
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
