import { apiRequest } from './adminApi';

export function listLocationPages(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/location-pages${qs ? `?${qs}` : ''}`);
}

export function getLocationPage(id) {
  return apiRequest(`/api/admin/location-pages/${id}`);
}

export function createLocationPage(payload) {
  return apiRequest('/api/admin/location-pages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateLocationPage(id, payload) {
  return apiRequest(`/api/admin/location-pages/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteLocationPage(id) {
  return apiRequest(`/api/admin/location-pages/${id}`, {
    method: 'DELETE',
  });
}
