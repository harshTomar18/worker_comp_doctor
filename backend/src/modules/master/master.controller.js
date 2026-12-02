import * as masterService from './master.service.js';

export async function listPublic(req, res, next) {
  try {
    const data = await masterService.listPublicMaster(req.query);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await masterService.listAdminMaster(req.query);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await masterService.createMasterItem(req.body || {});
    return res.status(201).json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await masterService.updateMasterItem(req.params.id, req.body || {});
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await masterService.deleteMasterItem(req.params.id);
    return res.json({ ok: true, message: 'Master item deleted.' });
  } catch (err) {
    return next(err);
  }
}
