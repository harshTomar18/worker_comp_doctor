import * as service from './providerClick.service.js';

export async function trackClick(req, res, next) {
  try {
    const doc = await service.recordProviderClick(req.body || {}, {
      ip: req.ip || req.headers['x-forwarded-for'] || '',
      userAgent: req.get('user-agent') || '',
    });
    res.status(201).json({ ok: true, id: doc._id });
  } catch (err) {
    next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await service.listAdminProviderClicks(req.query);
    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}
