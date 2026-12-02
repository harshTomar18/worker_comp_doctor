import { apiRequest } from './adminApi';

export function listRedirects(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/redirects${qs ? `?${qs}` : ''}`);
}

export function createRedirect(payload) {
  return apiRequest('/api/admin/redirects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateRedirect(id, payload) {
  return apiRequest(`/api/admin/redirects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteRedirect(id) {
  return apiRequest(`/api/admin/redirects/${id}`, {
    method: 'DELETE',
  });
}
