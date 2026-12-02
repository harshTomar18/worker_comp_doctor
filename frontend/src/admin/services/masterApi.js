import { apiRequest } from './adminApi';

export function listMasterItems(type = '') {
  const qs = type ? `?type=${encodeURIComponent(type)}` : '';
  return apiRequest(`/api/admin/master${qs}`);
}

export function createMasterItem(payload) {
  return apiRequest('/api/admin/master', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateMasterItem(id, payload) {
  return apiRequest(`/api/admin/master/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteMasterItem(id) {
  return apiRequest(`/api/admin/master/${id}`, {
    method: 'DELETE',
  });
}
