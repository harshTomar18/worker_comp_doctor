import * as service from './sitemap.service.js';

export async function getXml(req, res, next) {
  try {
    const siteUrl =
      process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
    const xml = await service.generateSitemapXml(siteUrl);
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  } catch (err) {
    next(err);
  }
}

export async function getSubXml(req, res, next) {
  try {
    const siteUrl =
      process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
    const xml = await service.generateSubSitemapXml(req.params.type, siteUrl);
    if (!xml) return next();
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  } catch (err) {
    next(err);
  }
}

export function getXsl(_req, res) {
  res.set('Content-Type', 'application/xslt+xml; charset=utf-8');
  res.send(service.generateSitemapXsl());
}

export async function getLlmsTxt(req, res, next) {
  try {
    const siteUrl =
      process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
    const txt = await service.generateLlmsTxt(siteUrl);
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send(txt);
  } catch (err) {
    next(err);
  }
}

export async function listAdmin(_req, res, next) {
  try {
    const data = await service.getMergedSitemapEntries();
    res.json({
      ok: true,
      data,
      siteUrl: process.env.SITE_URL || 'https://workerscompdoctorsnearme.com',
    });
  } catch (err) {
    next(err);
  }
}

export async function upsert(req, res, next) {
  try {
    const data = await service.upsertSitemapEntry(req.body || {});
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await service.updateSitemapEntry(req.params.id, req.body || {});
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await service.deleteSitemapEntry(req.params.id);
    res.json({ ok: true, message: 'Sitemap entry removed.' });
  } catch (err) {
    next(err);
  }
}
