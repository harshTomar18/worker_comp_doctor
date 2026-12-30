import { API_ENDPOINTS } from '../config/apiConfig';
import { getUtmParams } from '../utils/utm';

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || API_ENDPOINTS.appointments;

/**
 * Submits an appointment or contact request to the configured API baseUrl.
 */
export async function submitAppointmentRequest(payload) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      email: payload.email.trim(),
      zipCode: payload.zipCode.trim(),
      accidentDate: payload.accidentDate,
      hasAttorney: payload.hasAttorney,
      message: payload.message?.trim() || '',
      doctorName: payload.doctorName || '',
      doctorPhone: payload.doctorPhone || '',
      refererTitle: document.title,
      pageUrl: typeof window !== 'undefined' ? window.location.href : '',
      utm: getUtmParams(),
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || (data && (data.ok === false || data.success === false))) {
    throw new Error(
      data?.message ||
        `Submission failed (status ${response.status}). Please call +1 (516) 548-1955.`
    );
  }

  return { ok: true, data };
}
