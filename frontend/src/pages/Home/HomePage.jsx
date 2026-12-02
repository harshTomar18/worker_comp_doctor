import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, ShieldCheck } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import AppointmentForm from '../../components/forms/AppointmentForm';
import ProviderCard from '../../components/cards/ProviderCard';
import { HOME_DATA } from '../../data/home';
import { PROVIDERS } from '../../data/providers';
import { NAV_LOCATIONS, SITE } from '../../data/site';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import {
  fetchPublicMaster,
  fetchPublicProviders,
} from '../../services/publicContentService';

const DEFAULT_LOCATION_TABS = [
  'All',
  'Queens',
  'Brooklyn',
  'Manhattan',
  'Bronx',
  'Staten Island',
];

export default function HomePage() {
  const { openModal } = useAppointmentModal();
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [providers, setProviders] = useState(PROVIDERS);
  const [locationTabs, setLocationTabs] = useState(DEFAULT_LOCATION_TABS);

  useEffect(() => {
    fetchPublicProviders()
      .then((list) => {
        if (Array.isArray(list)) setProviders(list);
      })
      .catch(() => {});
    fetchPublicMaster('location')
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setLocationTabs(['All', ...list.map((item) => item.name)]);
        }
      })
      .catch(() => {});
  }, []);

  const featuredProviders =
    selectedLocation === 'All'
      ? providers.filter((p) => p.featured).slice(0, 8)
      : providers.filter((p) => p.location === selectedLocation).slice(0, 8);

  const homeSchema = useMemo(
    () => ({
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
    }),
    []
  );

  return (
    <>
      <SeoHead
        title={HOME_DATA.seo.title}
        description={HOME_DATA.seo.description}
        canonical={HOME_DATA.seo.canonical}
        schema={homeSchema}
      />

      {/* 1. Hero + Appointment Request Form */}
      <section className="hero hero-home">
        <div className="container hero-home-inner">
          <div>
            <span className="eyebrow">
              <ShieldCheck size={14} aria-hidden="true" />
              {HOME_DATA.hero.eyebrow}
            </span>
            <h1>
              Looking for a{' '}
              <span className="hero-title-accent">Workers Comp Doctor</span> Near Me?
            </h1>
            <p className="hero-subtitle">{HOME_DATA.hero.subtitle}</p>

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
              <h2>Find Workers Comp Doctors Near You</h2>
              <p className="form-note">Doctor appointments are subject to availability.</p>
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
              <span className="eyebrow">{HOME_DATA.networkIntro.eyebrow}</span>
              <h2 className="mt-4 mb-4">{HOME_DATA.networkIntro.title}</h2>
              <p className="lead">{HOME_DATA.networkIntro.description}</p>
            </div>
            <div className="media-frame">
              <img
                src="/images/Physical-Therapy-in-a-Modern-Clinic.jpg"
                alt="Healthcare provider examining an injured worker"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-tabs" role="tablist" aria-label="Filter featured providers by location">
              {locationTabs.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    role="tab"
                    aria-selected={selectedLocation === loc}
                    className={`filter-tab ${selectedLocation === loc ? 'active' : ''}`}
                    onClick={() => setSelectedLocation(loc)}
                  >
                    {loc}
                  </button>
              ))}
            </div>
            <Link to="/provider-network/" className="btn btn-outline">
              Explore Full Network ({providers.length} Providers)
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-4">
            {featuredProviders.map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Medical Specialties */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">Specialized Network for Injury</span>
            <h2>Explore Healthcare Options Across Different Specialties</h2>
            <p className="lead">
              Not every workplace injury calls for the same type of medical professional.
              We help you identify the right type of provider to contact for your medical
              needs.
            </p>
          </div>

          <div className="grid grid-4">
            {HOME_DATA.specialties.map((spec) => (
              <article key={spec.id} className="card card-hover specialty-card text-center">
                <div className="specialty-card-photo">
                  <img src={spec.image} alt={spec.title} loading="lazy" />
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
            <span className="eyebrow">Injuries by Body Area</span>
            <h2>Find Providers for Different Types of Work Injuries</h2>
            <p className="lead">
              Heavy lifting, repetitive movements, a workplace fall, or an unexpected
              accident — identifying an appropriate medical specialty helps you understand
              where to start.
            </p>
          </div>

          <div className="grid grid-3">
            {HOME_DATA.bodyInjuries.map((item) => (
              <article key={item.title} className="card card-hover specialty-card">
                <div className="injury-card-media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="injury-tags">
                  {item.conditions.map((cond) => (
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
            <span className="eyebrow">Why Patients Choose Us</span>
            <h2>A Simpler Way to Find a Workers Compensation Doctor</h2>
            <p className="lead">
              After a workplace injury, tracking down a healthcare provider can eat up time
              and research. WorkersCompDoctorNearMe.com helps make that initial process
              more straightforward.
            </p>
          </div>

          <div className="grid grid-3">
            {HOME_DATA.whyChooseUs.map((item, idx) => (
              <article key={item.title} className="card">
                <span className="step-number">{idx + 1}</span>
                <h3 className="mb-4">{item.title}</h3>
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
            <span className="eyebrow">Real Stories</span>
            <h2>Real Patients, Real Recoveries</h2>
          </div>

          <div className="grid grid-3">
            {HOME_DATA.testimonials.slice(0, 3).map((t) => (
              <article key={t.name} className="card testimonial-card">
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
              <h2>Ready to Connect With a Workers&apos; Compensation Doctor?</h2>
              <p>
                Call our team directly or submit an online appointment request to explore
                orthopedic, chiropractic, pain management, and physical therapy providers
                near you.
              </p>
            </div>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                Request Appointment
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
