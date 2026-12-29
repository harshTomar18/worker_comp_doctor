import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './tag.controller.js';

export const publicTagRouter = Router();
publicTagRouter.get('/active', controller.listPublic);

export const adminTagRouter = Router();
adminTagRouter.use(requireAuth);
adminTagRouter.get('/', controller.list);
adminTagRouter.get('/:id', controller.getOne);
adminTagRouter.post(
  '/',
  requireRole('super_admin', 'admin'),
  controller.create
);
adminTagRouter.post(
  '/gtm',
  requireRole('super_admin', 'admin'),
  controller.createGtm
);
adminTagRouter.put(
  '/:id',
  requireRole('super_admin', 'admin'),
  controller.update
);
adminTagRouter.patch(
  '/:id/toggle',
  requireRole('super_admin', 'admin'),
  controller.toggle
);
adminTagRouter.delete(
  '/:id',
  requireRole('super_admin', 'admin'),
  controller.remove
);
