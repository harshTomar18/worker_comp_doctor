import * as blogService from './blog.service.js';

export async function listPublic(req, res, next) {
  try {
    const data = await blogService.listPublicBlogs(req.query);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicBySlug(req, res, next) {
  try {
    const data = await blogService.getPublicBlogBySlug(req.params.slug);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await blogService.listAdminBlogs(req.query);
    return res.json({ ok: true, ...data });
  } catch (err) {
    return next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const data = await blogService.getAdminBlogById(req.params.id);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await blogService.createBlog(req.body || {});
    return res.status(201).json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await blogService.updateBlog(req.params.id, req.body || {});
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const data = await blogService.updateBlogStatus(req.params.id, req.body?.status);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await blogService.deleteBlog(req.params.id);
    return res.json({ ok: true, message: 'Blog deleted.' });
  } catch (err) {
    return next(err);
  }
}
