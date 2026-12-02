import * as service from './locationPage.service.js';

export async function listPublic(_req, res, next) {
  try {
    const data = await service.listPublicLocationPages();
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getPublicBySlug(req, res, next) {
  try {
    const data = await service.getPublicLocationPageBySlug(req.params.slug);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await service.listAdminLocationPages(req.query);
    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const data = await service.getAdminLocationPageById(req.params.id);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await service.createLocationPage(req.body || {});
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await service.updateLocationPage(req.params.id, req.body || {});
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await service.deleteLocationPage(req.params.id);
    res.json({ ok: true, message: 'Location page deleted.' });
  } catch (err) {
    next(err);
  }
}
