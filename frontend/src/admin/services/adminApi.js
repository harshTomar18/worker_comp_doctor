import { API_BASE_URL } from '../../config/apiConfig';

const TOKEN_KEY = 'wcd_admin_token';

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const token = getAdminToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !path.includes('/auth/login')) {
    setAdminToken('');
    window.dispatchEvent(new CustomEvent('wcd-admin-unauthorized'));
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || (data && data.ok === false)) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
  return url;
}

export async function loginAdmin(email, password) {
  return apiRequest('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchAdminProfile() {
  return apiRequest('/api/admin/profile');
}

export async function fetchDashboardStats() {
  return apiRequest('/api/admin/dashboard');
}

export async function fetchSettings() {
  return apiRequest('/api/admin/settings');
}

export async function updateSettings(payload) {
  return apiRequest('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function uploadAdminImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  return apiRequest('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });
}
