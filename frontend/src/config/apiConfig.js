// Update these URLs when deploying to Hostinger or another domain.
export const LOCAL_API_BASE_URL = 'http://127.0.0.1:5100';
export const PRODUCTION_API_BASE_URL = 'https://dev.workerscompdoctorsnearme.com';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? PRODUCTION_API_BASE_URL : LOCAL_API_BASE_URL);

export const API_ENDPOINTS = {
  appointments: `${API_BASE_URL}/api/appointments`,
  health: `${API_BASE_URL}/api/health`,
};
