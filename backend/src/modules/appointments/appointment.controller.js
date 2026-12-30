import * as appointmentService from './appointment.service.js';

export async function createPublic(req, res, next) {
  try {
    const doc = await appointmentService.createPublicAppointment(req.body || {}, {
      referer: req.get('referer') || '',
      pageUrl: req.body?.pageUrl || req.get('referer') || '',
    });
    return res.status(201).json({
      ok: true,
      id: doc._id,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await appointmentService.listAdminAppointments(req.query);
    return res.json({ ok: true, ...data });
  } catch (err) {
    return next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const data = await appointmentService.getAppointmentById(req.params.id);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const data = await appointmentService.updateAppointmentStatus(
      req.params.id,
      req.body || {},
      req.admin?.email
    );
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}
