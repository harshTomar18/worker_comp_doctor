import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './doctorInquiry.controller.js';

export const publicDoctorInquiryRouter = Router();
publicDoctorInquiryRouter.post('/', controller.createPublic);

export const adminDoctorInquiryRouter = Router();
adminDoctorInquiryRouter.use(requireAuth);
adminDoctorInquiryRouter.get('/', controller.listAdmin);
adminDoctorInquiryRouter.put(
  '/:id',
  requireRole('super_admin', 'admin', 'editor'),
  controller.update
);
adminDoctorInquiryRouter.delete(
  '/:id',
  requireRole('super_admin', 'admin'),
  controller.remove
);
