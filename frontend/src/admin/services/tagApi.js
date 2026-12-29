import { apiRequest } from './adminApi';

export function listTags(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
  const qs = new URLSearchParams(clean).toString();
  return apiRequest(`/api/admin/tags${qs ? `?${qs}` : ''}`);
}

export function getTag(id) {
  return apiRequest(`/api/admin/tags/${id}`);
}

export function createTag(payload) {
  return apiRequest('/api/admin/tags', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createGtmContainer(payload) {
  return apiRequest('/api/admin/tags/gtm', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTag(id, payload) {
  return apiRequest(`/api/admin/tags/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function toggleTagActive(id, isActive) {
  return apiRequest(`/api/admin/tags/${id}/toggle`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });
}

export function deleteTag(id) {
  return apiRequest(`/api/admin/tags/${id}`, {
    method: 'DELETE',
  });
}
