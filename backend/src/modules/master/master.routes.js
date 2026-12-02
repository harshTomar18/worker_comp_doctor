import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './master.controller.js';

export const publicMasterRouter = Router();
publicMasterRouter.get('/', controller.listPublic);

export const adminMasterRouter = Router();
adminMasterRouter.use(requireAuth);
adminMasterRouter.get('/', controller.listAdmin);
adminMasterRouter.post('/', requireRole('super_admin', 'admin', 'editor'), controller.create);
adminMasterRouter.put('/:id', requireRole('super_admin', 'admin', 'editor'), controller.update);
adminMasterRouter.delete('/:id', requireRole('super_admin', 'admin'), controller.remove);
