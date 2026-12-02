import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, ShieldCheck } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import AppointmentForm from '../../components/forms/AppointmentForm';
import ProviderMarquee from '../../components/cards/ProviderMarquee';
import { HOME_DATA } from '../../data/home';
import { PROVIDERS } from '../../data/providers';
import { NAV_LOCATIONS, SITE } from '../../data/site';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import {
  fetchPublicPageContent,
  fetchPublicProviders,
  resolvePublicMedia,
} from '../../services/publicContentService';

const DEFAULT_HOME_PAGE = {
  ...HOME_DATA,
  hero: {
    ...HOME_DATA.hero,
    formTitle: 'Find Workers Comp Doctors Near You',
    formSubtitle: 'Doctor appointments are subject to availability.',
  },
  networkIntro: {
    ...HOME_DATA.networkIntro,
    image: '/images/Physical-Therapy-in-a-Modern-Clinic.jpg',
  },
  specialtiesSection: {
    eyebrow: 'Specialized Network for Injury',
    title: 'Explore Healthcare Options Across Different Specialties',
    description:
      'Not every workplace injury calls for the same type of medical professional. We help you identify the right type of provider to contact for your medical needs.',
  },
  injuriesSection: {
    eyebrow: 'Injuries by Body Area',
    title: 'Find Providers for Different Types of Work Injuries',
    description:
      'Heavy lifting, repetitive movements, a workplace fall, or an unexpected accident — identifying an appropriate medical specialty helps you understand where to start.',
  },
  whyChooseSection: {
    eyebrow: 'Why Patients Choose Us',
    title: 'A Simpler Way to Find a Workers Compensation Doctor',
    description:
      'After a workplace injury, tracking down a healthcare provider can eat up time and research. WorkersCompDoctorNearMe.com helps make that initial process more straightforward.',
  },
  testimonialsSection: {
    eyebrow: 'Real Stories',
    title: 'Real Patients, Real Recoveries',
  },
  ctaBanner: {
    title: 'Ready to Connect With a Workers’ Compensation Doctor?',
    description:
      'Call our team directly or submit an online appointment request to explore orthopedic, chiropractic, pain management, and physical therapy providers near you.',
    buttonText: 'Request Appointment',
  },
};

export default function HomePage() {
  const { openModal } = useAppointmentModal();
  const [providers, setProviders] = useState(PROVIDERS);
  const [pageData, setPageData] = useState(DEFAULT_HOME_PAGE);

  useEffect(() => {
    fetchPublicProviders()
      .then((list) => {
        if (Array.isArray(list)) setProviders(list);
      })
      .catch(() => {});
    fetchPublicPageContent('home')
      .then((data) => {
        if (data && typeof data === 'object') {
          setPageData((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {});
  }, []);

  const marqueeProviders = useMemo(() => {
    const featured = providers.filter((p) => p.featured);
    return (featured.length > 0 ? featured : providers).slice(0, 8);
  }, [providers]);

  const homeSchema = useMemo(() => {
    if (pageData.seo?.schemaJson) {
      try {
        return JSON.parse(pageData.seo.schemaJson);
      } catch {
        // fallback to default schema
      }
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'MedicalOrganization',
      name: SITE.name,
      url: SITE.domain,
      telephone: SITE.phoneDisplay,
      email: SITE.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '244 Fifth Avenue, Suite M115',
        addressLocality: 'New York',
        addressRegion: 'NY',
        postalCode: '10001',
        addressCountry: 'US',
      },
    };
  }, [pageData.seo?.schemaJson]);

  return (
    <>
      <SeoHead
        title={pageData.seo?.title || HOME_DATA.seo.title}
        description={pageData.seo?.description || HOME_DATA.seo.description}
        keywords={pageData.seo?.keywords || ''}
        canonical={pageData.seo?.canonical || HOME_DATA.seo.canonical}
        schema={homeSchema}
      />

      {/* 1. Hero + Appointment Request Form */}
      <section className="hero hero-home">
        <div className="container hero-home-inner">
          <div>
            <span className="eyebrow">
              <ShieldCheck size={14} aria-hidden="true" />
              {pageData.hero?.eyebrow}
            </span>
            <h1>{pageData.hero?.title}</h1>
            <p className="hero-subtitle">{pageData.hero?.subtitle}</p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                Book Appointment
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <a href={SITE.phoneHref} className="btn btn-outline btn-lg">
                <Phone size={18} aria-hidden="true" />
                {SITE.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="hero-home-spacer" aria-hidden="true" />

          <div className="form-card hero-form-compact">
            <div className="form-card-header">
              <h2>{pageData.hero?.formTitle || 'Find Workers Comp Doctors Near You'}</h2>
              <p className="form-note">
                {pageData.hero?.formSubtitle || 'Doctor appointments are subject to availability.'}
              </p>
            </div>
            <AppointmentForm submitLabel="Submit Request" />
          </div>
        </div>
      </section>

      {/* 2. Locations Quick Bar */}
      <section className="trust-strip" aria-label="Service Locations">
        <div className="container">
          <div className="trust-strip-grid">
            {NAV_LOCATIONS.slice(0, 4).map((loc) => (
              <Link key={loc.path} to={loc.path} className="trust-strip-item">
                <span className="trust-strip-icon" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <span>Workers Comp Doctors in {loc.shortLabel}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Accident & Injury Specialists Network + Featured Providers */}
      <section className="section">
        <div className="container">
          <div className="split-layout mb-6">
            <div>
              <span className="eyebrow">{pageData.networkIntro?.eyebrow}</span>
              <h2 className="mt-4 mb-4">{pageData.networkIntro?.title}</h2>
              <p className="lead">{pageData.networkIntro?.description}</p>
            </div>
            <div className="media-frame">
              <img
                src={resolvePublicMedia(
                  pageData.networkIntro?.image || '/images/Physical-Therapy-in-a-Modern-Clinic.jpg'
                )}
                alt="Healthcare provider examining an injured worker"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="filter-bar" style={{ justifyContent: 'flex-end' }}>
            <Link to="/provider-network/" className="btn btn-outline">
              Explore Full Network 
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <ProviderMarquee providers={marqueeProviders} />
        </div>
      </section>

      {/* 4. Medical Specialties */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">{pageData.specialtiesSection?.eyebrow}</span>
            <h2>{pageData.specialtiesSection?.title}</h2>
            <p className="lead">{pageData.specialtiesSection?.description}</p>
          </div>

          <div className="grid grid-4">
            {(pageData.specialties || []).map((spec, idx) => (
              <article key={spec.id || spec.title || idx} className="card card-hover specialty-card text-center">
                <div className="specialty-card-photo">
                  <img
                    src={resolvePublicMedia(spec.image)}
                    alt={spec.title}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <h3>{spec.title}</h3>
                <p>{spec.description}</p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => openModal(null)}
                >
                  Request Appointment
                </button>
              </article>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/specialty/" className="btn btn-navy">
              View All Specialties in Detail
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Injuries by Body Area */}
      <section className="section">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">{pageData.injuriesSection?.eyebrow}</span>
            <h2>{pageData.injuriesSection?.title}</h2>
            <p className="lead">{pageData.injuriesSection?.description}</p>
          </div>

          <div className="grid grid-3">
            {(pageData.bodyInjuries || []).map((item, idx) => (
              <article key={item.title || idx} className="card card-hover specialty-card">
                <div className="injury-card-media">
                  <img
                    src={resolvePublicMedia(item.image)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="injury-tags">
                  {(item.conditions || []).map((cond) => (
                    <span key={cond} className="tag-pill">
                      {cond}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => openModal(null)}
                >
                  Book Appointment
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Patients Choose Us */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">{pageData.whyChooseSection?.eyebrow}</span>
            <h2>{pageData.whyChooseSection?.title}</h2>
            <p className="lead">{pageData.whyChooseSection?.description}</p>
          </div>

          <div className="grid grid-3">
            {(pageData.whyChooseUs || []).map((item, idx) => (
              <article key={item.title || idx} className="card why-choose-card">
                <span className="step-number">{idx + 1}</span>
                <h3>{item.title}</h3>
                <p className="text-muted">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Patient Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">{pageData.testimonialsSection?.eyebrow}</span>
            <h2>{pageData.testimonialsSection?.title}</h2>
          </div>

          <div className="grid grid-3">
            {(pageData.testimonials || []).slice(0, 3).map((t, idx) => (
              <article key={t.name || idx} className="card testimonial-card">
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <div className="testimonial-author">{t.name}</div>
                  <div className="testimonial-location">{t.location}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Final Conversion CTA */}
      <section className="section-sm">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>{pageData.ctaBanner?.title}</h2>
              <p>{pageData.ctaBanner?.description}</p>
            </div>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                {pageData.ctaBanner?.buttonText || 'Request Appointment'}
              </button>
              <a href={SITE.phoneHref} className="btn btn-outline-inverse btn-lg">
                <Phone size={18} aria-hidden="true" />
                {SITE.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
