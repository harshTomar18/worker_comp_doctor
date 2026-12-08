import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import * as controller from './providerClick.controller.js';

export const publicProviderClickRouter = Router();
publicProviderClickRouter.post('/', controller.trackClick);

export const adminProviderClickRouter = Router();
adminProviderClickRouter.use(requireAuth);
adminProviderClickRouter.get('/', controller.listAdmin);
