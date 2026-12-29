import * as service from './tag.service.js';

export async function listPublic(_req, res, next) {
  try {
    const data = await service.listPublicActiveTags();
    res.set('Cache-Control', 'no-cache');
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const data = await service.listTags(req.query);
    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const data = await service.getTagById(req.params.id);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await service.createTag(req.body || {}, req.admin?._id);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createGtm(req, res, next) {
  try {
    const data = await service.createGtmContainer(req.body || {}, req.admin?._id);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await service.updateTag(
      req.params.id,
      req.body || {},
      req.admin?._id
    );
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function toggle(req, res, next) {
  try {
    const data = await service.toggleTagActive(
      req.params.id,
      req.body?.isActive,
      req.admin?._id
    );
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await service.deleteTag(req.params.id);
    res.json({ ok: true, message: 'Tag script deleted.' });
  } catch (err) {
    next(err);
  }
}
