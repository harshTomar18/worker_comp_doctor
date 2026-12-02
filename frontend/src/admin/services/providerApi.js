import { apiRequest } from './adminApi';

export function listProviders(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/providers${qs ? `?${qs}` : ''}`);
}

export function getProvider(id) {
  return apiRequest(`/api/admin/providers/${id}`);
}

export function createProvider(payload) {
  return apiRequest('/api/admin/providers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateProvider(id, payload) {
  return apiRequest(`/api/admin/providers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteProvider(id) {
  return apiRequest(`/api/admin/providers/${id}`, {
    method: 'DELETE',
  });
}

export function importProviders(rows) {
  return apiRequest('/api/admin/providers/import', {
    method: 'POST',
    body: JSON.stringify({ rows }),
  });
}
