import * as faqService from './faq.service.js';

export async function listPublic(req, res, next) {
  try {
    const data = await faqService.listPublicFaqs(req.query);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await faqService.listAdminFaqs(req.query);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const data = await faqService.getFaqById(req.params.id);
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await faqService.createFaq(req.body || {});
    return res.status(201).json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await faqService.updateFaq(req.params.id, req.body || {});
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await faqService.deleteFaq(req.params.id);
    return res.json({ ok: true, message: 'FAQ deleted.' });
  } catch (err) {
    return next(err);
  }
}
