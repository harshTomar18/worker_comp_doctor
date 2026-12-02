import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './category.controller.js';

export const publicCategoryRouter = Router();
publicCategoryRouter.get('/', controller.listPublic);

export const adminCategoryRouter = Router();
adminCategoryRouter.use(requireAuth);
adminCategoryRouter.get('/', controller.listAdmin);
adminCategoryRouter.post('/', requireRole('super_admin', 'admin', 'editor'), controller.create);
adminCategoryRouter.put('/:id', requireRole('super_admin', 'admin', 'editor'), controller.update);
adminCategoryRouter.delete('/:id', requireRole('super_admin', 'admin'), controller.remove);
