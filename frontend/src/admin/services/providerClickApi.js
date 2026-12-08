import { apiRequest } from './adminApi';

export function listProviderClicks(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/provider-clicks${qs ? `?${qs}` : ''}`);
}
