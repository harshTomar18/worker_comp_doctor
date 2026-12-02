import * as providerService from './provider.service.js';

export async function listPublic(req, res, next) {
  try {
    const data = await providerService.listPublicProviders(req.query);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await providerService.listAdminProviders(req.query);
    return res.json({ ok: true, ...data });
  } catch (err) {
    return next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const data = await providerService.getProviderById(req.params.id);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await providerService.createProvider(req.body || {});
    return res.status(201).json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await providerService.updateProvider(req.params.id, req.body || {});
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await providerService.deleteProvider(req.params.id);
    return res.json({ ok: true, message: 'Provider deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

export async function bulkImport(req, res, next) {
  try {
    const data = await providerService.importProviders(req.body?.rows || []);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}
