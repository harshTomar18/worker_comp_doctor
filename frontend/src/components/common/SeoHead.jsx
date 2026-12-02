import { useEffect } from 'react';
import { SITE } from '../../data/site';

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function SeoHead({
  title,
  description,
  keywords,
  robots = 'index, follow',
  canonical,
  image,
  ogType = 'website',
  schema,
}) {
  useEffect(() => {
    const fullTitle = title || SITE.shortName;
    const rawImg = image || '/images/workerscompdoctorsnearme%20logo.png';
    const fullImage = /^https?:\/\//i.test(rawImg)
      ? rawImg
      : `${SITE.domain}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;
    document.title = fullTitle;

    upsertMeta('name', 'description', description);
    if (keywords) upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'robots', robots || 'index, follow');
    upsertLink('canonical', canonical || SITE.domain);

    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical || SITE.domain);
    upsertMeta('property', 'og:image', fullImage);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', SITE.shortName);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', fullImage);

    const existingSchema = document.getElementById('route-json-ld');
    if (existingSchema) existingSchema.remove();

    if (schema) {
      const script = document.createElement('script');
      script.id = 'route-json-ld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [title, description, keywords, robots, canonical, image, ogType, schema]);

  return null;
}
