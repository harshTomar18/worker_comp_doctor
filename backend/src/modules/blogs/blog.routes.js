import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './blog.controller.js';

export const publicBlogRouter = Router();
publicBlogRouter.get('/', controller.listPublic);
publicBlogRouter.get('/:slug', controller.getPublicBySlug);

export const adminBlogRouter = Router();
adminBlogRouter.use(requireAuth);
adminBlogRouter.get('/', controller.listAdmin);
adminBlogRouter.get('/:id', controller.getOne);
adminBlogRouter.post('/', requireRole('super_admin', 'admin', 'editor'), controller.create);
adminBlogRouter.put('/:id', requireRole('super_admin', 'admin', 'editor'), controller.update);
adminBlogRouter.patch('/:id/status', requireRole('super_admin', 'admin', 'editor'), controller.updateStatus);
adminBlogRouter.delete('/:id', requireRole('super_admin', 'admin'), controller.remove);
