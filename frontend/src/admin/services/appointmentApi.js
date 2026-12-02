import { apiRequest } from './adminApi';

export function listAppointments(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/appointments${qs ? `?${qs}` : ''}`);
}

export function getAppointment(id) {
  return apiRequest(`/api/admin/appointments/${id}`);
}

export function updateAppointmentStatus(id, payload) {
  return apiRequest(`/api/admin/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
