import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './provider.controller.js';

export const publicProviderRouter = Router();
publicProviderRouter.get('/', controller.listPublic);
publicProviderRouter.get('/:id', controller.getOne);

export const adminProviderRouter = Router();
adminProviderRouter.use(requireAuth);
adminProviderRouter.get('/', controller.listAdmin);
adminProviderRouter.get('/:id', controller.getOne);
adminProviderRouter.post('/', requireRole('super_admin', 'admin', 'editor'), controller.create);
adminProviderRouter.post('/import', requireRole('super_admin', 'admin', 'editor'), controller.bulkImport);
adminProviderRouter.put('/:id', requireRole('super_admin', 'admin', 'editor'), controller.update);
adminProviderRouter.delete('/:id', requireRole('super_admin', 'admin'), controller.remove);
