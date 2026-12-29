import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { fetchPublicRedirects } from '../services/publicContentService';
import MainLayout from '../layouts/MainLayout';
import PageLoader from '../components/common/PageLoader';
import TagInjector from '../components/common/TagInjector';
import HomePage from '../pages/Home/HomePage';
import ProtectedAdminRoute from '../admin/components/ProtectedAdminRoute';

const LOCATION_SLUGS = [
  'workers-comp-doctor-near-me-in-queens',
  'workers-comp-doctor-near-me-in-brooklyn',
  'workers-comp-doctor-near-me-in-bronx',
  'workers-comp-doctor-near-me-in-manhattan',
  'workers-comp-doctor-near-me-in-staten-island',
  'workers-comp-doctor-near-me-in-westchester',
];

const AboutPage = lazy(() => import('../pages/About/AboutPage'));
const ProviderNetworkPage = lazy(() =>
  import('../pages/Providers/ProviderNetworkPage')
);
const SpecialtyPage = lazy(() => import('../pages/Specialty/SpecialtyPage'));
const LocationsIndexPage = lazy(() => import('../pages/Locations/LocationsIndexPage'));
const LocationPage = lazy(() => import('../pages/Locations/LocationPage'));
const BlogListPage = lazy(() => import('../pages/Blogs/BlogListPage'));
const BlogDetailPage = lazy(() => import('../pages/Blogs/BlogDetailPage'));
const ContactPage = lazy(() => import('../pages/Contact/ContactPage'));
const RequestAppointmentPage = lazy(() =>
  import('../pages/Contact/RequestAppointmentPage')
);
const ForDoctorsPage = lazy(() => import('../pages/Contact/ForDoctorsPage'));
const ThankYouPage = lazy(() => import('../pages/Contact/ThankYouPage'));

// Lazy-loaded Admin Panel
const AdminLogin = lazy(() => import('../admin/pages/Login'));
const AdminLayout = lazy(() => import('../admin/layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('../admin/pages/Dashboard'));
const AdminProviderList = lazy(() =>
  import('../admin/pages/Providers/ProviderList')
);
const AdminProviderForm = lazy(() =>
  import('../admin/pages/Providers/ProviderForm')
);
const AdminAppointmentList = lazy(() =>
  import('../admin/pages/Appointments/AppointmentList')
);
const AdminAppointmentDetail = lazy(() =>
  import('../admin/pages/Appointments/AppointmentDetail')
);
const AdminBlogList = lazy(() => import('../admin/pages/Blogs/BlogList'));
const AdminBlogForm = lazy(() => import('../admin/pages/Blogs/BlogForm'));
const AdminCategoryList = lazy(() =>
  import('../admin/pages/Categories/CategoryList')
);
const AdminLocationPageList = lazy(() =>
  import('../admin/pages/LocationPages/LocationPageList')
);
const AdminLocationPageForm = lazy(() =>
  import('../admin/pages/LocationPages/LocationPageForm')
);
const AdminFaqList = lazy(() => import('../admin/pages/FAQs/FaqList'));
const AdminMasterData = lazy(() => import('../admin/pages/MasterData'));
const AdminSitemapManager = lazy(() => import('../admin/pages/SitemapManager'));
const AdminRedirectManager = lazy(() => import('../admin/pages/RedirectManager'));
const AdminTagManager = lazy(() => import('../admin/pages/TagManager'));
const AdminDoctorInquiries = lazy(() => import('../admin/pages/DoctorInquiries'));
const AdminProviderClicks = lazy(() => import('../admin/pages/ProviderClicks'));
const AdminPageContent = lazy(() => import('../admin/pages/PageContentManager'));
const AdminSettings = lazy(() => import('../admin/pages/Settings'));

function ScrollToTop() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const norm = pathname !== '/' && !pathname.endsWith('/') ? `${pathname}/` : pathname;
    fetchPublicRedirects()
      .then((rules) => {
        if (!Array.isArray(rules)) return;
        const match = rules.find(
          (r) => r.fromPath === pathname || r.fromPath === norm
        );
        if (!match) return;
        if (/^https?:\/\//i.test(match.toPath)) {
          window.location.replace(match.toPath);
        } else {
          navigate(`${match.toPath}${search || ''}`, { replace: true });
        }
      })
      .catch(() => {});
  }, [pathname, search, navigate]);

  return null;
}

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <TagInjector />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<ProtectedAdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="providers" element={<AdminProviderList />} />
              <Route path="providers/new" element={<AdminProviderForm />} />
              <Route path="providers/:id/edit" element={<AdminProviderForm />} />
              <Route path="appointments" element={<AdminAppointmentList />} />
              <Route path="appointments/:id" element={<AdminAppointmentDetail />} />
              <Route path="blogs" element={<AdminBlogList />} />
              <Route path="blogs/new" element={<AdminBlogForm />} />
              <Route path="blogs/:id/edit" element={<AdminBlogForm />} />
              <Route path="categories" element={<AdminCategoryList />} />
              <Route path="location-pages" element={<AdminLocationPageList />} />
              <Route path="location-pages/new" element={<AdminLocationPageForm />} />
              <Route
                path="location-pages/:id/edit"
                element={<AdminLocationPageForm />}
              />
              <Route path="faqs" element={<AdminFaqList />} />
              <Route path="master-data" element={<AdminMasterData />} />
              <Route path="sitemap" element={<AdminSitemapManager />} />
              <Route path="redirects" element={<AdminRedirectManager />} />
              <Route path="tags" element={<AdminTagManager />} />
              <Route path="doctor-inquiries" element={<AdminDoctorInquiries />} />
              <Route path="provider-clicks" element={<AdminProviderClicks />} />
              <Route path="page-content" element={<AdminPageContent />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>

          {/* Public Website Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about-us" element={<AboutPage />} />
            <Route path="/about-us/" element={<AboutPage />} />
            <Route path="/provider-network" element={<ProviderNetworkPage />} />
            <Route path="/provider-network/" element={<ProviderNetworkPage />} />
            <Route path="/specialty" element={<SpecialtyPage />} />
            <Route path="/specialty/" element={<SpecialtyPage />} />
            <Route path="/locations" element={<LocationsIndexPage />} />
            <Route path="/locations/" element={<LocationsIndexPage />} />
            <Route path="/blogs" element={<BlogListPage />} />
            <Route path="/blogs/" element={<BlogListPage />} />
            <Route path="/category/:categorySlug" element={<BlogListPage />} />
            <Route path="/category/:categorySlug/" element={<BlogListPage />} />
            <Route path="/contact-us" element={<ContactPage />} />
            <Route path="/contact-us/" element={<ContactPage />} />
            <Route
              path="/request-an-appointment"
              element={<RequestAppointmentPage />}
            />
            <Route
              path="/request-an-appointment/"
              element={<RequestAppointmentPage />}
            />
            <Route path="/for-doctors" element={<ForDoctorsPage />} />
            <Route path="/for-doctors/" element={<ForDoctorsPage />} />
            <Route path="/thank-you" element={<ThankYouPage />} />
            <Route path="/thank-you/" element={<ThankYouPage />} />

            {LOCATION_SLUGS.map((slug) => (
              <Route
                key={slug}
                path={`/${slug}/*`}
                element={<LocationPage locationSlug={slug} />}
              />
            ))}

            {/* Dynamic fallback for blogs and newly created location pages */}
            <Route path="/:slug" element={<BlogDetailPage />} />
            <Route path="/:slug/" element={<BlogDetailPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
