import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './faq.controller.js';

export const publicFaqRouter = Router();
publicFaqRouter.get('/', controller.listPublic);

export const adminFaqRouter = Router();
adminFaqRouter.use(requireAuth);
adminFaqRouter.get('/', controller.listAdmin);
adminFaqRouter.get('/:id', controller.getOne);
adminFaqRouter.post('/', requireRole('super_admin', 'admin', 'editor'), controller.create);
adminFaqRouter.put('/:id', requireRole('super_admin', 'admin', 'editor'), controller.update);
adminFaqRouter.delete('/:id', requireRole('super_admin', 'admin'), controller.remove);
