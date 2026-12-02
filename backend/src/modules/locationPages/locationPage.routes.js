import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './locationPage.controller.js';

export const publicLocationPageRouter = Router();
publicLocationPageRouter.get('/', controller.listPublic);
publicLocationPageRouter.get('/:slug', controller.getPublicBySlug);

export const adminLocationPageRouter = Router();
adminLocationPageRouter.use(requireAuth);
adminLocationPageRouter.get('/', controller.listAdmin);
adminLocationPageRouter.get('/:id', controller.getOne);
adminLocationPageRouter.post(
  '/',
  requireRole('super_admin', 'admin', 'editor'),
  controller.create
);
adminLocationPageRouter.put(
  '/:id',
  requireRole('super_admin', 'admin', 'editor'),
  controller.update
);
adminLocationPageRouter.delete(
  '/:id',
  requireRole('super_admin', 'admin'),
  controller.remove
);
