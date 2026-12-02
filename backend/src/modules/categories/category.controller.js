import * as categoryService from './category.service.js';

export async function listPublic(_req, res, next) {
  try {
    const data = await categoryService.listPublicCategories();
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmin(_req, res, next) {
  try {
    const data = await categoryService.listAdminCategories();
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await categoryService.createCategory(req.body || {});
    return res.status(201).json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await categoryService.updateCategory(req.params.id, req.body || {});
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await categoryService.deleteCategory(req.params.id);
    return res.json({ ok: true, message: 'Category deleted.' });
  } catch (err) {
    return next(err);
  }
}
