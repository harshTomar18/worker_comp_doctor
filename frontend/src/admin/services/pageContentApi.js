import { apiRequest } from './adminApi';

export function getAdminPageContent(slug) {
  return apiRequest(`/api/admin/page-content/${encodeURIComponent(slug)}`);
}

export function updateAdminPageContent(slug, data) {
  return apiRequest(`/api/admin/page-content/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    body: JSON.stringify({ data }),
  });
}
