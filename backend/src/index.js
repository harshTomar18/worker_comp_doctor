import express from 'express';
import compression from 'compression';
import cors from 'cors';
import mongoose from 'mongoose';
import { ENV } from './config/env.js';
import { connectDB } from '../db/connect.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { errorHandler } from './middleware/errorHandler.js';
import { seedDatabaseIfEmpty } from './utils/seed.js';

import adminRoutes from './modules/admin/admin.routes.js';
import {
  adminProviderRouter,
  publicProviderRouter,
} from './modules/providers/provider.routes.js';
import {
  adminAppointmentRouter,
  publicAppointmentRouter,
} from './modules/appointments/appointment.routes.js';
import {
  adminBlogRouter,
  publicBlogRouter,
} from './modules/blogs/blog.routes.js';
import {
  adminCategoryRouter,
  publicCategoryRouter,
} from './modules/categories/category.routes.js';
import {
  adminFaqRouter,
  publicFaqRouter,
} from './modules/faqs/faq.routes.js';
import {
  adminMasterRouter,
  publicMasterRouter,
} from './modules/master/master.routes.js';
import {
  adminLocationPageRouter,
  publicLocationPageRouter,
} from './modules/locationPages/locationPage.routes.js';
import {
  adminSitemapRouter,
  publicSitemapRouter,
} from './modules/sitemap/sitemap.routes.js';
import {
  adminRedirectRouter,
  publicRedirectRouter,
} from './modules/redirects/redirect.routes.js';
import {
  adminTagRouter,
  publicTagRouter,
} from './modules/tags/tag.routes.js';
import {
  adminDoctorInquiryRouter,
  publicDoctorInquiryRouter,
} from './modules/doctorInquiries/doctorInquiry.routes.js';
import {
  adminPageContentRouter,
  publicPageContentRouter,
} from './modules/pageContent/pageContent.routes.js';
import {
  adminProviderClickRouter,
  publicProviderClickRouter,
} from './modules/providerClicks/providerClick.routes.js';
import { ensurePageContentSeeded } from './modules/pageContent/pageContent.service.js';
import { startCrmOutboxWorker } from './modules/crm/crmOutbox.service.js';
import {
  getFrontendDistDir,
  ssrSeoMiddleware,
} from './modules/seo/ssrSeo.middleware.js';

const app = express();
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d' }));

app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 500).json({
    ok: connected,
    db: connected ? 'connected' : 'disconnected',
    port: ENV.PORT,
  });
});

// Public APIs
app.use('/api/providers', publicProviderRouter);
app.use('/api/appointments', publicAppointmentRouter);
app.use('/api/blogs', publicBlogRouter);
app.use('/api/categories', publicCategoryRouter);
app.use('/api/faqs', publicFaqRouter);
app.use('/api/master', publicMasterRouter);
app.use('/api/location-pages', publicLocationPageRouter);
app.use('/api/redirects', publicRedirectRouter);
app.use('/api/tags', publicTagRouter);
app.use('/api/doctor-inquiries', publicDoctorInquiryRouter);
app.use('/api/page-content', publicPageContentRouter);
app.use('/api/provider-clicks', publicProviderClickRouter);
app.use('/', publicSitemapRouter);

// Admin APIs (Protected by JWT + RBAC)
app.use('/api/admin', adminRoutes);
app.use('/api/admin/providers', adminProviderRouter);
app.use('/api/admin/appointments', adminAppointmentRouter);
app.use('/api/admin/blogs', adminBlogRouter);
app.use('/api/admin/categories', adminCategoryRouter);
app.use('/api/admin/faqs', adminFaqRouter);
app.use('/api/admin/master', adminMasterRouter);
app.use('/api/admin/location-pages', adminLocationPageRouter);
app.use('/api/admin/sitemap', adminSitemapRouter);
app.use('/api/admin/redirects', adminRedirectRouter);
app.use('/api/admin/tags', adminTagRouter);
app.use('/api/admin/doctor-inquiries', adminDoctorInquiryRouter);
app.use('/api/admin/page-content', adminPageContentRouter);
app.use('/api/admin/provider-clicks', adminProviderClickRouter);

const frontendDist = getFrontendDistDir();
if (frontendDist) {
  app.use(
    express.static(frontendDist, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes('assets') || filePath.includes('images')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    })
  );
}
app.use(ssrSeoMiddleware);

app.use(errorHandler);

connectDB()
  .then(async () => {
    await seedDatabaseIfEmpty();
    await ensurePageContentSeeded();
    startCrmOutboxWorker();
    app.listen(ENV.PORT, '127.0.0.1', () => {
      console.log(`WCD Backend API listening on http://127.0.0.1:${ENV.PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize backend:', err.message);
    process.exit(1);
  });
