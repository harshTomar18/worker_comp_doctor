import nodemailer from 'nodemailer';
import { ENV } from '../config/env.js';

let cachedTransporter = null;

export function getMailTransporter() {
  if (cachedTransporter) return cachedTransporter;
  if (!ENV.SMTP_HOST || !ENV.SMTP_USER || !ENV.SMTP_PASS) return null;

  cachedTransporter = nodemailer.createTransport({
    host: ENV.SMTP_HOST,
    port: ENV.SMTP_PORT,
    secure: ENV.SMTP_SECURE,
    auth: {
      user: ENV.SMTP_USER,
      pass: ENV.SMTP_PASS,
    },
  });
  return cachedTransporter;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendNotificationTableEmail({ subject, intro, replyTo, rows }) {
  const transporter = getMailTransporter();
  const recipients = String(ENV.NOTIFY_EMAILS || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

  if (!transporter || recipients.length === 0) return;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
      <h2 style="color: #0b2d52; margin-bottom: 12px;">${escapeHtml(subject)}</h2>
      <p style="margin-bottom: 16px; color: #475569;">${escapeHtml(intro)}</p>
      <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0;">
        <tbody>
          ${rows
            .map(
              ([label, val]) => `
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: 600; width: 38%;">${escapeHtml(label)}</td>
              <td style="padding: 10px 12px; border: 1px solid #e2e8f0;">${escapeHtml(val)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  const text = rows.map(([label, val]) => `${label}: ${val}`).join('\n');

  return transporter.sendMail({
    from: `"${ENV.SMTP_FROM_NAME}" <${ENV.SMTP_FROM_EMAIL}>`,
    to: recipients.join(', '),
    replyTo,
    subject,
    text,
    html,
  });
}

export async function sendAppointmentNotification(appointment) {
  const subject = appointment.doctorName
    ? `New Booking Request for ${appointment.doctorName} — ${appointment.name}`
    : `New Appointment / Callback Request — ${appointment.name}`;

  const rows = [
    ['Patient Name', appointment.name],
    ['Phone Number', appointment.phone],
    ['Email Address', appointment.email],
    ['ZIP Code', appointment.zipCode],
    ['Date of Accident', appointment.accidentDate],
    ['Has Attorney?', appointment.hasAttorney],
    ['Selected Provider', appointment.doctorName || 'General Request'],
    ['Provider Phone', appointment.doctorPhone || '—'],
    ['Injury / Message', appointment.message || '—'],
    ['Page Source', appointment.refererTitle || 'Website Form'],
  ];

  return sendNotificationTableEmail({
    subject,
    intro: 'A new appointment/request was submitted on WorkersCompDoctorsNearMe.com:',
    replyTo: appointment.email,
    rows,
  });
}

export async function sendDoctorInquiryNotification(inquiry) {
  const subject = `New Doctor / Clinic Directory Application — ${inquiry.doctorName} (${inquiry.clinicName})`;
  const insuranceList = Array.isArray(inquiry.insuranceAccepted)
    ? inquiry.insuranceAccepted.join(', ')
    : inquiry.insuranceAccepted;

  const rows = [
    ['Doctor Name', inquiry.doctorName],
    ['Practice / Clinic Name', inquiry.clinicName],
    ['Email Address', inquiry.email],
    ['Phone Number', inquiry.phone],
    ['Primary Specialty', inquiry.specialty],
    ['Primary Borough / Location', inquiry.location],
    ['Insurance / Case Types', insuranceList || '—'],
    ['Practice Details & Notes', inquiry.notes || '—'],
  ];

  return sendNotificationTableEmail({
    subject,
    intro: 'A new doctor/clinic directory application was submitted on WorkersCompDoctorsNearMe.com:',
    replyTo: inquiry.email,
    rows,
  });
}
