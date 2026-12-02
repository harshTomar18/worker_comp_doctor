import fs from 'node:fs';
import path from 'node:path';
import { HOME_DATA } from '../src/data/home.js';
import { ABOUT_DATA, SPECIALTY_PAGE_DATA } from '../src/data/pages.js';
import { LOCATIONS } from '../src/data/locations.js';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../src/data/blogs.js';
import { SITE } from '../src/data/site.js';

const DIST_DIR = path.resolve('dist');
const BASE_HTML = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const routes = [
  {
    path: '/',
    title: HOME_DATA.seo.title,
    description: HOME_DATA.seo.description,
    canonical: HOME_DATA.seo.canonical,
    h1: HOME_DATA.hero.title,
    bodyText: HOME_DATA.hero.subtitle,
  },
  {
    path: '/about-us/',
    title: ABOUT_DATA.seo.title,
    description: ABOUT_DATA.seo.description,
    canonical: ABOUT_DATA.seo.canonical,
    h1: ABOUT_DATA.mission.title,
    bodyText: ABOUT_DATA.mission.body,
  },
  {
    path: '/provider-network/',
    title: 'Providers | Workers Comp Doctor Near Me in New York City',
    description:
      "Explore our network of board-certified Workers' Compensation specialists across New York: Chiropractors, Orthopedic Surgeons, Pain Management Specialists, and Physical Therapists.",
    canonical: 'https://workerscompdoctorsnearme.com/provider-network/',
    h1: 'Explore Our Providers Network',
    bodyText:
      'Board-certified specialists committed to delivering the highest quality injury care across New York.',
  },
  {
    path: '/specialty/',
    title: SPECIALTY_PAGE_DATA.seo.title,
    description: SPECIALTY_PAGE_DATA.seo.description,
    canonical: SPECIALTY_PAGE_DATA.seo.canonical,
    h1: SPECIALTY_PAGE_DATA.title,
    bodyText: SPECIALTY_PAGE_DATA.intro,
  },
  {
    path: '/contact-us/',
    title: 'Contact Us | Workers Comp Doctor Near Me in NYC',
    description:
      'Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM. Call +1 (516) 548-1955 or send us a message.',
    canonical: 'https://workerscompdoctorsnearme.com/contact-us/',
    h1: 'Contact Us',
    bodyText:
      'Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM.',
  },
  {
    path: '/request-an-appointment/',
    title: 'Workers Comp Doctor Near Me in NYC | Req Appointment',
    description:
      'Connect with experienced injury specialists quickly and get the personalized care you need for a smooth recovery. Submit an appointment request online.',
    canonical: 'https://workerscompdoctorsnearme.com/request-an-appointment/',
    h1: 'Request An Appointment',
    bodyText:
      'Connect with experienced injury specialists quickly and get the personalized care you need for a smooth recovery.',
  },
  {
    path: '/thank-you/',
    title: 'Thank You - Workers Comp Doctor Near In New York City',
    description:
      'Your request has been successfully received. Our team of experts will review your details and connect with you within an hour.',
    canonical: 'https://workerscompdoctorsnearme.com/thank-you/',
    h1: 'Thank You',
    bodyText:
      'Your request has been successfully received. Our team of experts will review your details and connect with you within an hour.',
  },
  {
    path: '/blogs/',
    title: 'Blogs | Workers Comp Doctor Near Me in NYC',
    description:
      'Read guides and resources on finding Workers’ Compensation doctors, medical specialists involved in work injury claims, and navigating insurance in New York.',
    canonical: 'https://workerscompdoctorsnearme.com/blogs/',
    h1: 'Workers’ Compensation Guides & Blog',
    bodyText:
      'Helpful resources for injured workers navigating medical care, specialty providers, and Workers’ Compensation in New York.',
  },
  ...LOCATIONS.map((loc) => ({
    path: loc.path,
    title: loc.seo.title,
    description: loc.seo.description,
    canonical: loc.seo.canonical,
    h1: loc.hero.title,
    bodyText: loc.hero.description,
  })),
  ...BLOG_POSTS.map((post) => ({
    path: post.path,
    title: post.seo.title,
    description: post.seo.description,
    canonical: post.seo.canonical,
    h1: post.title,
    bodyText: post.excerpt,
  })),
  ...BLOG_CATEGORIES.map((cat) => ({
    path: cat.path,
    title: cat.seo.title,
    description: cat.seo.description,
    canonical: cat.seo.canonical,
    h1: `${cat.name} Articles`,
    bodyText: cat.seo.description,
  })),
];

function injectRouteMeta(html, route) {
  const metaTags = `
    <title>${escapeHtml(route.title)}</title>
    <meta name="description" content="${escapeHtml(route.description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${escapeHtml(route.canonical)}" />
    <meta property="og:title" content="${escapeHtml(route.title)}" />
    <meta property="og:description" content="${escapeHtml(route.description)}" />
    <meta property="og:url" content="${escapeHtml(route.canonical)}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(route.title)}" />
    <meta name="twitter:description" content="${escapeHtml(route.description)}" />
  `;

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta[^>]+name=["']description["'][^>]*>/i, '')
    .replace('</head>', `${metaTags}\n  </head>`);

  const noscriptFallback = `<noscript><main><h1>${escapeHtml(route.h1)}</h1><p>${escapeHtml(route.bodyText)}</p><p>Call ${escapeHtml(SITE.phoneDisplay)} or visit <a href="/">Home</a>.</p></main></noscript>`;
  out = out.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscriptFallback}`);
  return out;
}

for (const route of routes) {
  const html = injectRouteMeta(BASE_HTML, route);
  if (route.path === '/') {
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html);
  } else {
    const cleanRel = route.path.replace(/^\/|\/$/g, '');
    const targetDir = path.join(DIST_DIR, cleanRel);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html);
  }
}

// Generate sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${escapeHtml(r.canonical)}</loc>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml);

console.log(`Prerendered ${routes.length} static route HTML files and generated dist/sitemap.xml.`);
