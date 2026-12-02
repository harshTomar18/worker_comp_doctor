import { API_BASE_URL } from '../../config/apiConfig';
import { apiRequest } from './adminApi';

export function listSitemapEntries() {
  return apiRequest('/api/admin/sitemap');
}

export function upsertSitemapEntry(payload) {
  return apiRequest('/api/admin/sitemap', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSitemapEntry(id, payload) {
  return apiRequest(`/api/admin/sitemap/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteSitemapEntry(id) {
  return apiRequest(`/api/admin/sitemap/${id}`, {
    method: 'DELETE',
  });
}

export function getPublicSitemapUrl() {
  return `${API_BASE_URL || ''}/sitemap.xml`;
}
