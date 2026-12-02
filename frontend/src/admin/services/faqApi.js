import { apiRequest } from './adminApi';

export function listFaqs(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/faqs${qs ? `?${qs}` : ''}`);
}

export function createFaq(payload) {
  return apiRequest('/api/admin/faqs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFaq(id, payload) {
  return apiRequest(`/api/admin/faqs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteFaq(id) {
  return apiRequest(`/api/admin/faqs/${id}`, {
    method: 'DELETE',
  });
}
