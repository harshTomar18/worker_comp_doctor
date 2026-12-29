import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Blog } from '../../models/Blog.js';
import { Category } from '../../models/Category.js';
import { LocationPage } from '../../models/LocationPage.js';
import { PageContent } from '../../models/PageContent.js';
import { SitemapEntry } from '../../models/SitemapEntry.js';
import { findActiveRedirect } from '../redirects/redirect.service.js';
import { getRenderedTagsForPath } from '../tags/tag.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../../../../frontend/dist');
const DIST_INDEX = path.join(DIST_DIR, 'index.html');
const DEV_INDEX = path.resolve(__dirname, '../../../../frontend/index.html');
const DEFAULT_OG_IMAGE_PATH = '/images/workerscompdoctorsnearme-Fabicon.png';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSiteUrl(req) {
  const envUrl = process.env.SITE_URL;
  if (envUrl) return envUrl.replace(/\/+$/, '');
  return `${req.protocol}://${req.get('host')}`;
}

function resolveAbsoluteImage(rawImg, siteUrl) {
  const img = rawImg || DEFAULT_OG_IMAGE_PATH;
  if (/^https?:\/\//i.test(img)) return img;
  return `${siteUrl}${img.startsWith('/') ? '' : '/'}${img}`;
}

function normalizePath(rawPath = '/') {
  let p = String(rawPath || '/').split('?')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  if (p !== '/' && !p.endsWith('/')) p = `${p}/`;
  return p;
}

const CORE_SEO = {
  '/': {
    title: 'Best Workers Comp Doctor Near Me | Get Connected',
    description:
      'Looking for a Workers Comp Doctor Near Me? WorkersCompDoctorNearMe.com helps injured workers connect with orthopedic specialists, chiropractors, pain management doctors, and physical therapists.',
    h1: 'Workers Comp Doctor Near Me in New York City',
  },
  '/about-us/': {
    title: 'About Us | Workers Comp Doctor Near Me in New York City',
    description:
      'Learn how WorkersCompDoctorsNearMe.com connects injured workers in New York with board-certified Workers Compensation doctors and specialists.',
    h1: 'About WorkersCompDoctorNearMe.com',
  },
  '/provider-network/': {
    title: 'Providers | Workers Comp Doctor Near Me in New York City',
    description:
      "Explore our network of board-certified Workers' Compensation specialists across New York: Chiropractors, Orthopedic Surgeons, Pain Management Specialists, and Physical Therapists.",
    h1: 'Explore Our Providers Network',
  },
  '/specialty/': {
    title: 'Specialties | Workers Comp Doctor Near Me in New York City',
    description:
      'Explore Workers Compensation medical specialties including Orthopedics, Pain Management, Chiropractic Care, and Physical Therapy in New York.',
    h1: 'Medical Specialties',
  },
  '/locations/': {
    title: 'Our Locations | Workers Comp Doctor Near Me in NYC',
    description:
      'Explore all New York boroughs and regions served by WorkersCompDoctorsNearMe.com including Queens, Brooklyn, Bronx, Manhattan, Staten Island, and Westchester.',
    h1: 'Our Locations',
  },
  '/blogs/': {
    title: 'Blogs | Workers Comp Doctor Near Me in New York City',
    description:
      'Read helpful guides and articles about Workers Compensation doctors, workplace injury care, and recovery in New York.',
    h1: 'Workers Compensation Resources & Blogs',
  },
  '/contact-us/': {
    title: 'Contact Us | Workers Comp Doctor Near Me in NYC',
    description:
      'Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM. Call +1 (516) 548-1955 or send us a message.',
    h1: 'Contact Us',
  },
  '/request-an-appointment/': {
    title: 'Workers Comp Doctor Near Me in NYC | Req Appointment',
    description:
      'Connect with experienced injury specialists quickly and get the personalized care you need for a smooth recovery. Submit an appointment request online.',
    h1: 'Request An Appointment',
  },
  '/for-doctors/': {
    title: 'For Doctors & Clinics | Join WorkersCompDoctorsNearMe.com',
    description:
      'Apply to join our New York Workers’ Compensation and No-Fault doctor directory. Connect with injured workers seeking board-certified specialists across NYC and Long Island.',
    h1: 'For Doctors & Clinics',
  },
  '/thank-you/': {
    title: 'Thank You - Workers Comp Doctor Near In New York City',
    description:
      'Your request has been successfully received. Our team of experts will review your details and connect with you within an hour.',
    robots: 'noindex, follow',
    h1: 'Thank You',
  },
};

async function resolveRouteSeo(reqPath, siteUrl) {
  const norm = normalizePath(reqPath);
  const slug = norm.replace(/^\/+|\/+$/g, '');

  if (norm === '/admin/' || norm.startsWith('/admin/')) {
    return {
      statusCode: 200,
      title: 'Admin Panel | WorkersCompDoctorNearMe.com',
      description: 'WorkersCompDoctorNearMe.com Administration',
      keywords: '',
      robots: 'noindex, nofollow',
      canonical: `${siteUrl}${norm}`,
      image: resolveAbsoluteImage('', siteUrl),
      ogType: 'website',
      schemaJson: '',
      noscriptHtml: '',
    };
  }

  if (CORE_SEO[norm]) {
    let core = CORE_SEO[norm];
    let customSchemaJson = '';
    if (norm === '/' || norm === '/about-us/' || norm === '/specialty/') {
      const pageSlug =
        norm === '/' ? 'home' : norm === '/about-us/' ? 'about' : 'specialty';
      const dynamicPage = await PageContent.findOne({ slug: pageSlug }).select('data.seo').lean();
      if (dynamicPage?.data?.seo) {
        core = {
          ...core,
          title: dynamicPage.data.seo.title || core.title,
          description: dynamicPage.data.seo.description || core.description,
          keywords: dynamicPage.data.seo.keywords || core.keywords || '',
        };
        if (dynamicPage.data.seo.schemaJson) {
          try {
            customSchemaJson = JSON.stringify(JSON.parse(dynamicPage.data.seo.schemaJson));
          } catch {
            customSchemaJson = '';
          }
        }
      }
    }
    const breadcrumbSchema =
      norm === '/'
        ? ''
        : JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: core.h1,
                item: `${siteUrl}${norm}`,
              },
            ],
          });
    return {
      statusCode: 200,
      title: core.title,
      description: core.description,
      keywords: core.keywords || '',
      robots: core.robots || 'index, follow',
      canonical: `${siteUrl}${norm}`,
      image: resolveAbsoluteImage('', siteUrl),
      ogType: 'website',
      schemaJson: customSchemaJson || breadcrumbSchema,
      noscriptHtml: `<main><h1>${escapeHtml(core.h1)}</h1><p>${escapeHtml(core.description)}</p></main>`,
    };
  }

  if (norm.startsWith('/category/')) {
    const catSlug = norm.replace(/^\/category\/|\/+$/g, '');
    const cat = await Category.findOne({ slug: catSlug }).lean();
    if (cat) {
      const canonical = `${siteUrl}/category/${cat.slug}/`;
      const schemaJson = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${siteUrl}/blogs/` },
          { '@type': 'ListItem', position: 3, name: cat.name, item: canonical },
        ],
      });
      return {
        statusCode: 200,
        title: `${cat.name} | Workers Comp Doctor Near Me`,
        description: cat.description || CORE_SEO['/blogs/'].description,
        keywords: '',
        robots: 'index, follow',
        canonical,
        image: resolveAbsoluteImage('', siteUrl),
        ogType: 'website',
        schemaJson,
        noscriptHtml: `<main><h1>${escapeHtml(cat.name)}</h1><p>${escapeHtml(cat.description || '')}</p></main>`,
      };
    }
  }

  if (slug) {
    const locPage = await LocationPage.findOne({
      slug,
      status: 'published',
      isActive: true,
    }).lean();
    if (locPage) {
      let schemaJson = locPage.seo?.schemaJson || '';
      if (!schemaJson && locPage.faqs?.length) {
        schemaJson = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: locPage.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        });
      }
      const title = locPage.seo?.title || locPage.hero?.title || locPage.name;
      const description =
        locPage.seo?.description || locPage.hero?.description || '';
      const linksHtml = (locPage.internalLinks || [])
        .map((l) => `<a href="${escapeHtml(l.url)}">${escapeHtml(l.label)}</a>`)
        .join(' | ');
      return {
        statusCode: 200,
        title,
        description,
        keywords: locPage.seo?.keywords || '',
        robots: locPage.seo?.robots || 'index, follow',
        canonical: locPage.seo?.canonical || `${siteUrl}/${locPage.slug}/`,
        image: resolveAbsoluteImage(locPage.about?.image, siteUrl),
        ogType: 'website',
        schemaJson,
        noscriptHtml: `<main><h1>${escapeHtml(locPage.hero?.title || title)}</h1><p>${escapeHtml(locPage.hero?.description || description)}</p>${locPage.about?.content || ''}${linksHtml ? `<nav>${linksHtml}</nav>` : ''}</main>`,
      };
    }

    const blog = await Blog.findOne({ slug, status: 'published' }).lean();
    if (blog) {
      const canonical = blog.seo?.canonical || `${siteUrl}/${blog.slug}/`;
      const schemaJson = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: blog.title,
            description: blog.seo?.description || blog.excerpt || '',
            image: resolveAbsoluteImage(blog.featuredImage, siteUrl),
            datePublished: blog.publishedAt || blog.createdAt,
            publisher: {
              '@type': 'Organization',
              name: 'WorkersCompDoctorsNearMe.com',
              url: siteUrl,
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${siteUrl}/blogs/` },
              { '@type': 'ListItem', position: 3, name: blog.title, item: canonical },
            ],
          },
        ],
      });
      return {
        statusCode: 200,
        title: blog.seo?.title || blog.title,
        description: blog.seo?.description || blog.excerpt || '',
        keywords: blog.seo?.keywords || '',
        robots: blog.seo?.robots || 'index, follow',
        canonical,
        image: resolveAbsoluteImage(blog.featuredImage, siteUrl),
        ogType: 'article',
        schemaJson,
        noscriptHtml: `<article><h1>${escapeHtml(blog.title)}</h1><p>${escapeHtml(blog.excerpt || '')}</p>${blog.content || ''}</article>`,
      };
    }

    const customEntry = await SitemapEntry.findOne({
      path: norm,
      isActive: true,
    }).lean();
    if (customEntry) {
      return {
        statusCode: 200,
        title: customEntry.label || CORE_SEO['/'].title,
        description: CORE_SEO['/'].description,
        keywords: '',
        robots: 'index, follow',
        canonical: `${siteUrl}${norm}`,
        image: resolveAbsoluteImage('', siteUrl),
        ogType: 'website',
        schemaJson: '',
        noscriptHtml: '',
      };
    }
  }

  return {
    statusCode: 404,
    title: 'Page Not Found | WorkersCompDoctorsNearMe.com',
    description: 'The requested page could not be found.',
    keywords: '',
    robots: 'noindex, nofollow',
    canonical: `${siteUrl}${norm}`,
    image: resolveAbsoluteImage('', siteUrl),
    ogType: 'website',
    schemaJson: '',
    noscriptHtml: '',
  };
}

function injectSeoTags(html, seo) {
  const cleaned = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name=["']description["'][\s\S]*?>/gi, '')
    .replace(/<meta\s+name=["']keywords["'][\s\S]*?>/gi, '')
    .replace(/<meta\s+name=["']robots["'][\s\S]*?>/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][\s\S]*?>/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["'][\s\S]*?>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][\s\S]*?>/gi, '')
    .replace(/<script\s+id=["']route-json-ld["'][\s\S]*?<\/script>/gi, '');

  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    seo.description
      ? `<meta name="description" content="${escapeHtml(seo.description)}" />`
      : '',
    seo.keywords
      ? `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />`
      : '',
    `<meta name="robots" content="${escapeHtml(seo.robots || 'index, follow')}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    seo.description
      ? `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
      : '',
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`,
    seo.image
      ? `<meta property="og:image" content="${escapeHtml(seo.image)}" />`
      : '',
    `<meta property="og:type" content="${escapeHtml(seo.ogType || 'website')}" />`,
    `<meta property="og:site_name" content="WorkersCompDoctorsNearMe.com" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    seo.description
      ? `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`
      : '',
    seo.image
      ? `<meta name="twitter:image" content="${escapeHtml(seo.image)}" />`
      : '',
  ];

  if (seo.schemaJson) {
    try {
      const cleanedJson = String(seo.schemaJson)
        .trim()
        .replace(/^<script[^>]*>/i, '')
        .replace(/<\/script>\s*$/i, '')
        .trim();
      const parsed = JSON.parse(cleanedJson);
      tags.push(
        `<script id="route-json-ld" type="application/ld+json">${JSON.stringify(parsed)}</script>`
      );
    } catch {
      // skip invalid JSON-LD
    }
  }

  let output = cleaned.replace(
    '</head>',
    () => `  ${tags.filter(Boolean).join('\n    ')}\n  </head>`
  );

  if (seo.noscriptHtml) {
    output = output.replace(
      '<div id="root"></div>',
      () => `<noscript>${seo.noscriptHtml}</noscript>\n    <div id="root"></div>`
    );
  }

  return output;
}

function injectDynamicTags(html, tagBuckets) {
  if (!tagBuckets) return html;
  let output = html;

  const headParts = [...(tagBuckets.head || [])];
  if (Array.isArray(tagBuckets.injectedIds) && tagBuckets.injectedIds.length > 0) {
    headParts.push(
      `<script>window.__WCD_SSR_TAGS__=${JSON.stringify(tagBuckets.injectedIds)};</script>`
    );
  }
  if (headParts.length > 0) {
    const headBlock = `\n    ${headParts.join('\n    ')}\n  `;
    output = output.replace(/<\/head>/i, () => `${headBlock}</head>`);
  }

  if (tagBuckets.body_start?.length > 0) {
    const bodyStartBlock = `\n    ${tagBuckets.body_start.join('\n    ')}\n`;
    output = output.replace(/<body[^>]*>/i, (match) => `${match}${bodyStartBlock}`);
  }

  if (tagBuckets.body_end?.length > 0) {
    const bodyEndBlock = `\n    ${tagBuckets.body_end.join('\n    ')}\n  `;
    output = output.replace(/<\/body>/i, () => `${bodyEndBlock}</body>`);
  }

  return output;
}

export function getFrontendDistDir() {
  return fs.existsSync(DIST_DIR) ? DIST_DIR : null;
}

export async function ssrSeoMiddleware(req, res, next) {
  if (
    req.method !== 'GET' ||
    req.path.startsWith('/api/') ||
    req.path.startsWith('/uploads/') ||
    req.path === '/sitemap.xml' ||
    req.path === '/llms.txt'
  ) {
    return next();
  }

  // Check admin-configured 301/302 redirects first
  try {
    const customRedirect = await findActiveRedirect(req.path);
    if (customRedirect) {
      const qsIdx = req.originalUrl.indexOf('?');
      const qs = qsIdx >= 0 ? req.originalUrl.slice(qsIdx) : '';
      return res.redirect(customRedirect.statusCode || 301, `${customRedirect.toPath}${qs}`);
    }
  } catch {
    // continue normal routing if redirect lookup fails
  }

  // Enforce trailing slash with 301 redirect on public content URLs
  if (
    req.path !== '/' &&
    !req.path.endsWith('/') &&
    !req.path.startsWith('/admin') &&
    !/\.[a-z0-9]{1,8}$/i.test(req.path)
  ) {
    const qsIdx = req.originalUrl.indexOf('?');
    const qs = qsIdx >= 0 ? req.originalUrl.slice(qsIdx) : '';
    return res.redirect(301, `${req.path}/${qs}`);
  }

  const templatePath = fs.existsSync(DIST_INDEX)
    ? DIST_INDEX
    : fs.existsSync(DEV_INDEX)
      ? DEV_INDEX
      : null;
  if (!templatePath) return next();

  try {
    const html = fs.readFileSync(templatePath, 'utf8');
    const siteUrl = getSiteUrl(req);
    const seo = await resolveRouteSeo(req.path, siteUrl);
    let rendered = injectSeoTags(html, seo);

    const isAdminPath = req.path === '/admin' || req.path.startsWith('/admin/');
    if (!isAdminPath) {
      try {
        const tagBuckets = await getRenderedTagsForPath(req.path);
        rendered = injectDynamicTags(rendered, tagBuckets);
      } catch {
        // fail open so pages still render if tag lookup fails
      }
    }

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.status(seo.statusCode || 200).send(rendered);
  } catch (err) {
    next(err);
  }
}
