import { apiRequest } from './adminApi';

export function listDoctorInquiries(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/api/admin/doctor-inquiries${qs ? `?${qs}` : ''}`);
}

export function updateDoctorInquiry(id, payload) {
  return apiRequest(`/api/admin/doctor-inquiries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteDoctorInquiry(id) {
  return apiRequest(`/api/admin/doctor-inquiries/${id}`, {
    method: 'DELETE',
  });
}
