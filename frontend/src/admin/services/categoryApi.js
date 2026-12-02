import { apiRequest } from './adminApi';

export function listCategories() {
  return apiRequest('/api/admin/categories');
}

export function createCategory(payload) {
  return apiRequest('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCategory(id, payload) {
  return apiRequest(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteCategory(id) {
  return apiRequest(`/api/admin/categories/${id}`, {
    method: 'DELETE',
  });
}
