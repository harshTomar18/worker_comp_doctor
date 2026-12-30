import { DoctorInquiry } from '../../models/DoctorInquiry.js';
import { cleanString } from '../../utils/sanitize.js';
import { sendDoctorInquiryNotification } from '../../utils/mailer.js';
import { enqueueCrmLead } from '../crm/crmOutbox.service.js';

export async function createPublicDoctorInquiry(payload = {}, requestContext = {}) {
  const doctorName = cleanString(payload.doctorName);
  const clinicName = cleanString(payload.clinicName);
  const email = cleanString(payload.email).toLowerCase();
  const phone = cleanString(payload.phone);
  const specialty = cleanString(payload.specialty);
  const location = cleanString(payload.location);
  const notes = cleanString(payload.notes || '');
  const insuranceAccepted = Array.isArray(payload.insuranceAccepted)
    ? payload.insuranceAccepted.map((i) => cleanString(i)).filter(Boolean)
    : [];

  const digits = phone.replace(/\D/g, '');
  if (!doctorName || !clinicName || digits.length < 10) {
    const err = new Error('Doctor name, clinic name, and valid 10-digit phone are required.');
    err.statusCode = 400;
    throw err;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const err = new Error('Valid email address is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!specialty || !location) {
    const err = new Error('Primary specialty and location are required.');
    err.statusCode = 400;
    throw err;
  }

  const created = await DoctorInquiry.create({
    doctorName,
    clinicName,
    email,
    phone,
    specialty,
    location,
    insuranceAccepted,
    notes,
    status: 'pending',
  });

  sendDoctorInquiryNotification(created)
    .then((info) => {
      if (info) {
        console.log('Doctor inquiry email sent:', info.messageId, 'to:', info.accepted);
      }
    })
    .catch((err) => {
      console.error('Doctor inquiry email notification failed:', err.message);
    });

  enqueueCrmLead({
    lead: created,
    leadType: 'doctor_inquiry',
    requestContext: {
      pageUrl: requestContext.pageUrl || payload?.pageUrl || '',
      referer: requestContext.referer || '',
      formName: payload?.formName || 'Doctor Directory Application',
      utm: payload?.utm || requestContext.utm || {},
    },
  });

  return created;
}

export async function listAdminDoctorInquiries({
  page = 1,
  limit = 20,
  search = '',
  status = 'all',
}) {
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [
      { doctorName: rx },
      { clinicName: rx },
      { email: rx },
      { specialty: rx },
      { location: rx },
    ];
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    DoctorInquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    DoctorInquiry.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
}

export async function updateDoctorInquiry(id, payload = {}) {
  const update = {};
  if (
    payload.status &&
    ['pending', 'reviewed', 'approved', 'rejected'].includes(payload.status)
  ) {
    update.status = payload.status;
  }
  if (payload.adminNote !== undefined) {
    update.adminNote = cleanString(payload.adminNote);
  }
  const doc = await DoctorInquiry.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  }).lean();
  if (!doc) {
    const err = new Error('Doctor inquiry not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function deleteDoctorInquiry(id) {
  const doc = await DoctorInquiry.findByIdAndDelete(id).lean();
  if (!doc) {
    const err = new Error('Doctor inquiry not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
