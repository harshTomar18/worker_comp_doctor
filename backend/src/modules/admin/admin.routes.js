import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import { uploadImage } from '../../middleware/upload.js';
import * as controller from './admin.controller.js';

const router = Router();

router.post('/auth/login', controller.login);
router.get('/profile', requireAuth, controller.getProfile);
router.get('/dashboard', requireAuth, controller.getDashboard);
router.get('/settings', requireAuth, controller.getSettings);
router.put(
  '/settings',
  requireAuth,
  requireRole('super_admin', 'admin'),
  controller.updateSettings
);
router.post(
  '/upload',
  requireAuth,
  uploadImage.single('image'),
  controller.uploadMedia
);

export default router;
