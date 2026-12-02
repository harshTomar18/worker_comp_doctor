import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './sitemap.controller.js';

export const publicSitemapRouter = Router();
publicSitemapRouter.get('/sitemap.xsl', controller.getXsl);
publicSitemapRouter.get('/sitemap.xml', controller.getXml);
publicSitemapRouter.get('/api/sitemap.xml', controller.getXml);
publicSitemapRouter.get('/sitemap-:type.xml', controller.getSubXml);
publicSitemapRouter.get('/llms.txt', controller.getLlmsTxt);

export const adminSitemapRouter = Router();
adminSitemapRouter.use(requireAuth);
adminSitemapRouter.get('/', controller.listAdmin);
adminSitemapRouter.post(
  '/',
  requireRole('super_admin', 'admin', 'editor'),
  controller.upsert
);
adminSitemapRouter.put(
  '/:id',
  requireRole('super_admin', 'admin', 'editor'),
  controller.update
);
adminSitemapRouter.delete(
  '/:id',
  requireRole('super_admin', 'admin'),
  controller.remove
);
