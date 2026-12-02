import * as service from './pageContent.service.js';

export async function getPublicPageContent(req, res, next) {
  try {
    const result = await service.getPageContentBySlug(req.params.slug);
    res.json({ ok: true, data: result.data, updatedAt: result.updatedAt });
  } catch (err) {
    next(err);
  }
}

export async function getAdminPageContent(req, res, next) {
  try {
    const result = await service.getPageContentBySlug(req.params.slug);
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminPageContent(req, res, next) {
  try {
    const adminEmail = req.user?.email || req.user?.name || 'admin';
    const result = await service.updatePageContentBySlug(req.params.slug, req.body || {}, adminEmail);
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}
