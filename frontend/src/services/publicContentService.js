import { API_BASE_URL } from '../config/apiConfig';

export function resolvePublicMedia(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
  return url;
}

async function fetchJson(path) {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json.data;
}

export function fetchPublicProviders(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return fetchJson(`/api/providers${qs ? `?${qs}` : ''}`);
}

export function fetchPublicBlogs(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return fetchJson(`/api/blogs${qs ? `?${qs}` : ''}`);
}

export function fetchPublicBlogBySlug(slug) {
  return fetchJson(`/api/blogs/${slug}`);
}

export function fetchPublicCategories() {
  return fetchJson('/api/categories');
}

export function fetchPublicLocationPages() {
  return fetchJson('/api/location-pages');
}

export function fetchPublicLocationPageBySlug(slug) {
  return fetchJson(`/api/location-pages/${slug}`);
}

export function fetchPublicMaster(type = '') {
  const qs = type ? `?type=${encodeURIComponent(type)}` : '';
  return fetchJson(`/api/master${qs}`);
}

export function fetchPublicRedirects() {
  return fetchJson('/api/redirects/active');
}

export function fetchPublicTags() {
  return fetchJson('/api/tags/active');
}

export function fetchPublicPageContent(slug) {
  return fetchJson(`/api/page-content/${encodeURIComponent(slug)}`);
}

export function trackProviderClick(provider, buttonType) {
  if (!provider?.name) return;
  try {
    fetch(`${API_BASE_URL}/api/provider-clicks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        providerId: provider._id || provider.id || '',
        providerName: provider.name,
        specialty: provider.specialty || '',
        location: provider.location || '',
        phone: provider.phone || '',
        buttonType,
        pagePath: typeof window !== 'undefined' ? window.location.pathname : '/',
      }),
    }).catch(() => {});
  } catch {
    // non-blocking analytics
  }
}
