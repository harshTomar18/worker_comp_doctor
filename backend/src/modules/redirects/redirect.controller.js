import * as service from './redirect.service.js';

export async function listPublic(_req, res, next) {
  try {
    const data = await service.listPublicActiveRedirects();
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const data = await service.listRedirects(req.query);
    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await service.createRedirect(req.body || {});
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await service.updateRedirect(req.params.id, req.body || {});
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await service.deleteRedirect(req.params.id);
    res.json({ ok: true, message: 'Redirect deleted.' });
  } catch (err) {
    next(err);
  }
}
