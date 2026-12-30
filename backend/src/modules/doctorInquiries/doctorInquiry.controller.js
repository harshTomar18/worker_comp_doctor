import * as service from './doctorInquiry.service.js';

export async function createPublic(req, res, next) {
  try {
    const doc = await service.createPublicDoctorInquiry(req.body || {}, {
      referer: req.get('referer') || '',
      pageUrl: req.body?.pageUrl || req.get('referer') || '',
    });
    res.status(201).json({
      ok: true,
      message: 'Application received. Our provider relations team will review and reach out shortly.',
      id: doc._id,
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await service.listAdminDoctorInquiries(req.query);
    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await service.updateDoctorInquiry(req.params.id, req.body || {});
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await service.deleteDoctorInquiry(req.params.id);
    res.json({ ok: true, message: 'Doctor inquiry deleted.' });
  } catch (err) {
    next(err);
  }
}
