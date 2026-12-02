import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ENV } from '../../config/env.js';
import { AdminUser } from '../../models/AdminUser.js';
import { Provider } from '../../models/Provider.js';
import { Appointment } from '../../../models/Appointment.js';
import { Blog } from '../../models/Blog.js';
import { MasterItem } from '../../models/MasterItem.js';
import { Faq } from '../../models/Faq.js';
import { Setting } from '../../models/Setting.js';

export async function loginAdmin(email, password) {
  const user = await AdminUser.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !user.isActive) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const valid = await bcrypt.compare(String(password), user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN }
  );

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      lastLoginAt: user.lastLoginAt,
    },
  };
}

export async function getDashboardStats() {
  const [
    totalProviders,
    activeProviders,
    totalAppointments,
    pendingAppointments,
    confirmedAppointments,
    completedAppointments,
    cancelledAppointments,
    totalBlogs,
    publishedBlogs,
    draftBlogs,
    totalLocations,
    totalFaqs,
    recentAppointments,
    recentProviders,
    recentBlogs,
    monthlyRaw,
  ] = await Promise.all([
    Provider.countDocuments(),
    Provider.countDocuments({ isActive: true }),
    Appointment.countDocuments(),
    Appointment.countDocuments({ status: { $in: ['pending', 'new'] } }),
    Appointment.countDocuments({ status: { $in: ['confirmed', 'scheduled'] } }),
    Appointment.countDocuments({ status: { $in: ['completed', 'closed'] } }),
    Appointment.countDocuments({ status: 'cancelled' }),
    Blog.countDocuments(),
    Blog.countDocuments({ status: 'published' }),
    Blog.countDocuments({ status: 'draft' }),
    MasterItem.countDocuments({ type: 'location' }),
    Faq.countDocuments(),
    Appointment.find().sort({ createdAt: -1 }).limit(5).lean(),
    Provider.find().sort({ createdAt: -1 }).limit(5).lean(),
    Blog.find()
      .populate('categories', 'name slug')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Appointment.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 },
    ]),
  ]);

  const inactiveProviders = totalProviders - activeProviders;

  return {
    counts: {
      totalProviders,
      activeProviders,
      inactiveProviders,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      totalLocations,
      totalFaqs,
    },
    statusDistribution: [
      { label: 'Pending', value: pendingAppointments },
      { label: 'Confirmed', value: confirmedAppointments },
      { label: 'Completed', value: completedAppointments },
      { label: 'Cancelled', value: cancelledAppointments },
    ],
    monthlyAppointments: monthlyRaw
      .map((m) => ({
        month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
        count: m.count,
      }))
      .reverse(),
    recentAppointments,
    recentProviders,
    recentBlogs,
  };
}

export async function getSiteSettings() {
  const doc = await Setting.findOne({ key: 'site' }).lean();
  return (
    doc || {
      siteName: '',
      phoneDisplay: '',
      appointmentPhoneDisplay: '',
      email: '',
      address: '',
      hours: '',
      disclaimer: '',
    }
  );
}

export async function updateSiteSettings(payload) {
  const allowed = {
    siteName: String(payload.siteName ?? '').trim(),
    phoneDisplay: String(payload.phoneDisplay ?? '').trim(),
    appointmentPhoneDisplay: String(payload.appointmentPhoneDisplay ?? '').trim(),
    email: String(payload.email ?? '').trim(),
    address: String(payload.address ?? '').trim(),
    hours: String(payload.hours ?? '').trim(),
    disclaimer: String(payload.disclaimer ?? '').trim(),
  };

  return Setting.findOneAndUpdate(
    { key: 'site' },
    { $set: allowed },
    { new: true, upsert: true }
  ).lean();
}
