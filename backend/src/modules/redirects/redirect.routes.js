import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './redirect.controller.js';

export const publicRedirectRouter = Router();
publicRedirectRouter.get('/active', controller.listPublic);

export const adminRedirectRouter = Router();
adminRedirectRouter.use(requireAuth);
adminRedirectRouter.get('/', controller.list);
adminRedirectRouter.post(
  '/',
  requireRole('super_admin', 'admin', 'editor'),
  controller.create
);
adminRedirectRouter.put(
  '/:id',
  requireRole('super_admin', 'admin', 'editor'),
  controller.update
);
adminRedirectRouter.delete(
  '/:id',
  requireRole('super_admin', 'admin'),
  controller.remove
);
