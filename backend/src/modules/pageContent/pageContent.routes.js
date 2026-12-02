import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as ctrl from './pageContent.controller.js';

export const publicPageContentRouter = Router();
publicPageContentRouter.get('/:slug', ctrl.getPublicPageContent);

export const adminPageContentRouter = Router();
adminPageContentRouter.use(requireAuth, requireRole('super_admin', 'editor'));
adminPageContentRouter.get('/:slug', ctrl.getAdminPageContent);
adminPageContentRouter.put('/:slug', ctrl.updateAdminPageContent);
