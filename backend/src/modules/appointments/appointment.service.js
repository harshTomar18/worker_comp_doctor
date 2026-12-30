import { Appointment } from '../../../models/Appointment.js';
import { sendAppointmentNotification } from '../../utils/mailer.js';
import { enqueueCrmLead } from '../crm/crmOutbox.service.js';

const ALLOWED_TRANSITIONS = {
  new: ['pending', 'confirmed', 'completed', 'cancelled'],
  pending: ['confirmed', 'completed', 'cancelled'],
  contacted: ['confirmed', 'completed', 'cancelled'],
  scheduled: ['confirmed', 'completed', 'cancelled'],
  confirmed: ['completed', 'cancelled', 'pending'],
  completed: [],
  cancelled: ['pending'],
  closed: [],
};

export async function createPublicAppointment(payload, requestContext = {}) {
  const {
    name = '',
    phone = '',
    email = '',
    zipCode = '',
    accidentDate = '',
    hasAttorney = '',
    message = '',
    doctorName = '',
    doctorPhone = '',
    refererTitle = '',
  } = payload || {};

  const digits = String(phone).replace(/\D/g, '');
  if (!String(name).trim() || digits.length < 10) {
    const err = new Error('Valid name and 10-digit phone are required.');
    err.statusCode = 400;
    throw err;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    const err = new Error('Valid email address is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!/^\d{5,6}(-\d{4})?$/.test(String(zipCode).trim())) {
    const err = new Error('Valid 5 or 6-digit ZIP code is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(accidentDate))) {
    const err = new Error('Valid accident date is required.');
    err.statusCode = 400;
    throw err;
  }
  if (hasAttorney !== 'Yes' && hasAttorney !== 'No') {
    const err = new Error('Attorney selection (Yes/No) is required.');
    err.statusCode = 400;
    throw err;
  }

  const created = await Appointment.create({
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: String(email).trim(),
    zipCode: String(zipCode).trim(),
    accidentDate,
    hasAttorney,
    message: String(message || '').trim(),
    doctorName: String(doctorName || '').trim(),
    doctorPhone: String(doctorPhone || '').trim(),
    refererTitle: String(refererTitle || '').trim(),
    status: 'pending',
    statusHistory: [
      {
        status: 'pending',
        note: 'Submitted via public website',
        changedBy: 'System',
      },
    ],
  });

  sendAppointmentNotification(created)
    .then((info) => {
      if (info) {
        console.log('Appointment email sent:', info.messageId, 'to:', info.accepted);
      }
    })
    .catch((err) => {
      console.error('Appointment email notification failed:', err.message);
    });

  enqueueCrmLead({
    lead: created,
    leadType: 'appointment',
    requestContext: {
      pageUrl: requestContext.pageUrl || payload?.pageUrl || '',
      referer: requestContext.referer || '',
      formName: payload?.formName || requestContext.formName || '',
      utm: payload?.utm || requestContext.utm || {},
    },
  });

  return created;
}

export async function listAdminAppointments({
  page = 1,
  limit = 15,
  search = '',
  status = '',
  date = '',
  type = '',
}) {
  const filter = {};
  if (status && status !== 'all') {
    if (status === 'pending') filter.status = { $in: ['pending', 'new', 'contacted'] };
    else if (status === 'confirmed') filter.status = { $in: ['confirmed', 'scheduled'] };
    else if (status === 'completed') filter.status = { $in: ['completed', 'closed'] };
    else filter.status = status;
  }
  if (date) filter.accidentDate = date;
  if (type) filter.appointmentType = type;

  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { doctorName: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Appointment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Appointment.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

export async function getAppointmentById(id) {
  const doc = await Appointment.findById(id).lean();
  if (!doc) {
    const err = new Error('Appointment not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function updateAppointmentStatus(id, { status, note = '', appointmentTime, appointmentType }, adminEmail) {
  const doc = await Appointment.findById(id);
  if (!doc) {
    const err = new Error('Appointment not found.');
    err.statusCode = 404;
    throw err;
  }

  const nextStatus = String(status || '').toLowerCase();
  const allowed = ALLOWED_TRANSITIONS[doc.status] || ['pending', 'confirmed', 'completed', 'cancelled'];
  if (nextStatus !== doc.status && !allowed.includes(nextStatus)) {
    const err = new Error(
      `Cannot change appointment status from "${doc.status}" to "${nextStatus}".`
    );
    err.statusCode = 400;
    throw err;
  }

  if (appointmentTime !== undefined) doc.appointmentTime = String(appointmentTime).trim();
  if (appointmentType !== undefined) doc.appointmentType = String(appointmentType).trim();

  if (nextStatus !== doc.status || note) {
    doc.status = nextStatus;
    doc.statusHistory.push({
      status: nextStatus,
      note: String(note || '').trim(),
      changedBy: adminEmail || 'Admin',
      changedAt: new Date(),
    });
  }

  await doc.save();
  return doc;
}
