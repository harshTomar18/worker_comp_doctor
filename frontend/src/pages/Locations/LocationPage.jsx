import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Phone } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import AppointmentForm from '../../components/forms/AppointmentForm';
import ProviderMarquee from '../../components/cards/ProviderMarquee';
import FaqAccordion from '../../components/common/FaqAccordion';
import { LOCATION_BY_SLUG } from '../../data/locations';
import { PROVIDERS } from '../../data/providers';
import { SITE } from '../../data/site';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import {
  fetchPublicLocationPageBySlug,
  fetchPublicProviders,
  resolvePublicMedia,
} from '../../services/publicContentService';

export default function LocationPage({ locationSlug }) {
  const staticLocation = LOCATION_BY_SLUG[locationSlug] || null;
  const [locationData, setLocationData] = useState(staticLocation);
  const [providers, setProviders] = useState(PROVIDERS);
  const { openModal } = useAppointmentModal();

  useEffect(() => {
    setLocationData(LOCATION_BY_SLUG[locationSlug] || null);
    fetchPublicLocationPageBySlug(locationSlug)
      .then((doc) => {
        if (doc) setLocationData(doc);
      })
      .catch(() => {});
    fetchPublicProviders()
      .then((list) => {
        if (Array.isArray(list)) setProviders(list);
      })
      .catch(() => {});
  }, [locationSlug]);

  const localProviders = useMemo(() => {
    if (!locationData) return [];
    return providers.filter((p) => p.location === locationData.name);
  }, [locationData, providers]);

  const resolvedSchema = useMemo(() => {
    if (locationData?.seo?.schemaJson) {
      try {
        const cleaned = String(locationData.seo.schemaJson)
          .trim()
          .replace(/^<script[^>]*>/i, '')
          .replace(/<\/script>\s*$/i, '')
          .trim();
        if (cleaned) return JSON.parse(cleaned);
      } catch {
        // fallback to faqSchema
      }
    }
    if (!locationData || !locationData.faqs?.length) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: locationData.faqs
        .filter((f) => f.schemaEligible !== false)
        .map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
    };
  }, [locationData]);

  if (!locationData) return null;

  return (
    <>
      <SeoHead
        title={locationData.seo?.title}
        description={locationData.seo?.description}
        keywords={locationData.seo?.keywords}
        robots={locationData.seo?.robots}
        canonical={locationData.seo?.canonical}
        image={locationData.about?.image}
        schema={resolvedSchema}
      />

      {/* Hero + Form */}
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>{locationData.name}</span>
            </nav>
            <span className="eyebrow eyebrow-dark">{locationData.hero.eyebrow}</span>
            <h1>{locationData.hero.title}</h1>
            <p className="hero-subtitle">{locationData.hero.description}</p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                Book Appointment
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <a href={SITE.phoneHref} className="btn btn-outline-inverse btn-lg">
                <Phone size={18} aria-hidden="true" />
                {SITE.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="form-card form-card-compact">
            <div className="form-card-header">
              <h2>Find Workers Comp Doctors Near You</h2>
              <p className="form-note">Doctor appointments are subject to availability.</p>
            </div>
            <AppointmentForm submitLabel="Submit Request" />
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="trust-strip">
        <div className="container trust-strip-grid">
          {locationData.trustBadges.map((badge) => (
            <div key={badge} className="trust-strip-item">
              <span className="trust-strip-icon" aria-hidden="true">
                <CheckCircle2 size={18} />
              </span>
              <span>{badge}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Local Providers */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Accident &amp; Injury Specialists Network</span>
            <h2>{locationData.networkHeading}</h2>
            <p className="lead">{locationData.networkDescription}</p>
          </div>

          <ProviderMarquee providers={localProviders} />
        </div>
      </section>

      {/* About This Service */}
      <section className="section section-surface">
        <div className="container split-layout">
          <div>
            <span className="eyebrow">{locationData.about.eyebrow}</span>
            <h2 className="mt-4 mb-4">{locationData.about.title}</h2>
            {locationData.about.content ? (
              <div
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: locationData.about.content }}
              />
            ) : (
              (locationData.about.paragraphs || []).map((p) => (
                <p key={p}>{p}</p>
              ))
            )}
            <div className="mt-6">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openModal(null)}
              >
                Book Appointment
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="media-frame">
            <img
              src={resolvePublicMedia(locationData.about.image)}
              alt={locationData.about.title}
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Conditions */}
      <section id="conditions" className="section">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">{locationData.conditionsEyebrow}</span>
            <h2>{locationData.conditionsTitle}</h2>
          </div>

          <div className="grid grid-4">
            {locationData.conditions.map((cond) => (
              <article key={cond.title} className="card">
                <h3 className="mb-2">{cond.title}</h3>
                <p className="text-muted">{cond.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">{locationData.processEyebrow || 'How It Works'}</span>
            <h2>{locationData.processTitle}</h2>
          </div>

          <div className="steps-grid">
            {locationData.steps.map((step, i) => (
              <article key={step.title} className="step-card">
                <span className="step-number">{i + 1}</span>
                <h3 className="mb-2">{step.title}</h3>
                <p className="text-muted">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="section">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">Common Questions</span>
            <h2>{locationData.faqTitle}</h2>
          </div>
          <FaqAccordion items={locationData.faqs} />
        </div>
      </section>

      {/* SEO Internal Links / Interlinking */}
      {locationData.internalLinks?.length > 0 && (
        <section className="section section-surface">
          <div className="container">
            <div className="section-header section-header-center">
              <span className="eyebrow">Explore More</span>
              <h2>
                {locationData.internalLinksHeading ||
                  'Explore Nearby Locations & Specialties'}
              </h2>
            </div>
            <div className="filter-tabs" style={{ justifyContent: 'center' }}>
              {locationData.internalLinks.map((item) => (
                <Link
                  key={`${item.url}-${item.label}`}
                  to={item.url}
                  className="filter-tab"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="section-sm">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>{locationData.ctaBanner.title}</h2>
              <p>{locationData.ctaBanner.description}</p>
            </div>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                Book Appointment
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
