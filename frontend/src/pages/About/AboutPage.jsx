import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import { ABOUT_DATA } from '../../data/pages';
import { useAppointmentModal } from '../../context/AppointmentModalContext';

export default function AboutPage() {
  const { openModal } = useAppointmentModal();

  return (
    <>
      <SeoHead
        title={ABOUT_DATA.seo.title}
        description={ABOUT_DATA.seo.description}
        canonical={ABOUT_DATA.seo.canonical}
      />

      <section className="page-banner">
        <div className="container split-layout">
          <div>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>About Us</span>
            </nav>
            <span className="eyebrow eyebrow-dark">{ABOUT_DATA.mission.eyebrow}</span>
            <h1>{ABOUT_DATA.mission.title}</h1>
            <p>{ABOUT_DATA.mission.body}</p>
          </div>
          <div className="media-frame">
            <img
              src={ABOUT_DATA.mission.bannerImage}
              alt="About WorkersCompDoctorsNearMe.com"
            />
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container split-layout">
          <div>
            <div className="tag-pill tag-pill-accent mb-4">
              <Star size={14} aria-hidden="true" /> {ABOUT_DATA.mission.rating}{' '}
              {ABOUT_DATA.mission.ratingLabel}
            </div>
            <h2 className="mb-6">How We Support Injured Workers</h2>
            <div className="grid">
              {ABOUT_DATA.mission.highlights.map((h) => (
                <div key={h.title} className="card">
                  <h3 className="mb-2">{h.title}</h3>
                  <p className="text-muted">{h.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="media-frame">
            <img
              src={ABOUT_DATA.mission.image}
              alt="WorkersCompDoctorsNearMe.com healthcare provider connections"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">What Matters to Us</span>
            <h2>The Values Behind Our Commitment to Injured Workers</h2>
            <p className="lead">
              We believe finding the right medical care should be a simple and informed
              process. Our values guide how we connect individuals with healthcare
              providers.
            </p>
          </div>

          <div className="grid grid-3">
            {ABOUT_DATA.values.map((val) => (
              <article key={val.title} className="card card-hover value-card">
                <div className="value-card-icon">
                  <img src={val.image} alt={val.title} loading="lazy" />
                </div>
                <h3>{val.title}</h3>
                <p>{val.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Injured at Work? Get the Medical Care You Need.</h2>
              <p>
                Find experienced workers&apos; compensation doctors near you and take the
                next step toward recovery.
              </p>
            </div>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                Book Appointment
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
