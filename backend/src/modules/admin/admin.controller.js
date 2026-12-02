import * as adminService from './admin.service.js';

export async function login(req, res, next) {
  try {
    const { email = '', password = '' } = req.body || {};
    if (!email.trim() || !password) {
      return res
        .status(400)
        .json({ ok: false, message: 'Email and password are required.' });
    }
    const result = await adminService.loginAdmin(email, password);
    return res.json({ ok: true, ...result });
  } catch (err) {
    return next(err);
  }
}

export function getProfile(req, res) {
  return res.json({ ok: true, user: req.admin });
}

export async function getDashboard(_req, res, next) {
  try {
    const data = await adminService.getDashboardStats();
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getSettings(_req, res, next) {
  try {
    const data = await adminService.getSiteSettings();
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const data = await adminService.updateSiteSettings(req.body || {});
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export function uploadMedia(req, res) {
  if (!req.file) {
    return res.status(400).json({ ok: false, message: 'No image file provided.' });
  }
  return res.status(201).json({
    ok: true,
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
}
