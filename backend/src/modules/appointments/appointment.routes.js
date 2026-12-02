import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/rbac.js';
import * as controller from './appointment.controller.js';

export const publicAppointmentRouter = Router();
publicAppointmentRouter.post('/', controller.createPublic);

export const adminAppointmentRouter = Router();
adminAppointmentRouter.use(requireAuth);
adminAppointmentRouter.get('/', controller.listAdmin);
adminAppointmentRouter.get('/:id', controller.getOne);
adminAppointmentRouter.patch(
  '/:id/status',
  requireRole('super_admin', 'admin', 'editor'),
  controller.updateStatus
);
