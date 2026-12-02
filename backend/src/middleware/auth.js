import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { AdminUser } from '../models/AdminUser.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';

    if (!token) {
      return res.status(401).json({ ok: false, message: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    const admin = await AdminUser.findById(decoded.sub).select('-passwordHash');
    if (!admin || !admin.isActive) {
      return res.status(401).json({ ok: false, message: 'Invalid or inactive account.' });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ ok: false, message: 'Session expired or invalid token.' });
  }
}
