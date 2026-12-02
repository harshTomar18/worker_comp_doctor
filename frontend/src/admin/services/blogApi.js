import { apiRequest } from './adminApi';

export function listBlogs(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/blogs${qs ? `?${qs}` : ''}`);
}

export function getBlog(id) {
  return apiRequest(`/api/admin/blogs/${id}`);
}

export function createBlog(payload) {
  return apiRequest('/api/admin/blogs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBlog(id, payload) {
  return apiRequest(`/api/admin/blogs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function updateBlogStatus(id, status) {
  return apiRequest(`/api/admin/blogs/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteBlog(id) {
  return apiRequest(`/api/admin/blogs/${id}`, {
    method: 'DELETE',
  });
}
