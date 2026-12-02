import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import { ABOUT_DATA } from '../../data/pages';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import {
  fetchPublicPageContent,
  resolvePublicMedia,
} from '../../services/publicContentService';

const DEFAULT_ABOUT_PAGE = {
  ...ABOUT_DATA,
  mission: {
    ...ABOUT_DATA.mission,
    supportTitle: 'How We Support Injured Workers',
  },
  valuesSection: {
    eyebrow: 'What Matters to Us',
    title: 'The Values Behind Our Commitment to Injured Workers',
    description:
      'We believe finding the right medical care should be a simple and informed process. Our values guide how we connect individuals with healthcare providers.',
  },
  ctaBanner: {
    title: "Injured at Work? Get the Medical Care You Need.",
    description:
      "Find experienced workers' compensation doctors near you and take the next step toward recovery.",
    buttonText: 'Book Appointment',
  },
};

export default function AboutPage() {
  const { openModal } = useAppointmentModal();
  const [pageData, setPageData] = useState(DEFAULT_ABOUT_PAGE);

  useEffect(() => {
    fetchPublicPageContent('about')
      .then((data) => {
        if (data && typeof data === 'object') {
          setPageData((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {});
  }, []);

  const mission = pageData.mission || DEFAULT_ABOUT_PAGE.mission;
  let customSchema = null;
  if (pageData.seo?.schemaJson) {
    try {
      customSchema = JSON.parse(pageData.seo.schemaJson);
    } catch {
      customSchema = null;
    }
  }

  return (
    <>
      <SeoHead
        title={pageData.seo?.title || ABOUT_DATA.seo.title}
        description={pageData.seo?.description || ABOUT_DATA.seo.description}
        keywords={pageData.seo?.keywords || ''}
        canonical={pageData.seo?.canonical || ABOUT_DATA.seo.canonical}
        schema={customSchema}
      />

      <section className="page-banner">
        <div className="container split-layout">
          <div>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>About Us</span>
            </nav>
            <span className="eyebrow eyebrow-dark">{mission.eyebrow}</span>
            <h1>{mission.title}</h1>
            <p>{mission.body}</p>
          </div>
          <div className="media-frame">
            <img
              src={resolvePublicMedia(mission.bannerImage)}
              alt="About WorkersCompDoctorsNearMe.com"
            />
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container split-layout">
          <div>
            <div className="tag-pill tag-pill-accent mb-4">
              <Star size={14} aria-hidden="true" /> {mission.rating}{' '}
              {mission.ratingLabel}
            </div>
            <h2 className="mb-6">{mission.supportTitle || 'How We Support Injured Workers'}</h2>
            <div className="grid">
              {(mission.highlights || []).map((h, idx) => (
                <div key={h.title || idx} className="card">
                  <h3 className="mb-2">{h.title}</h3>
                  <p className="text-muted">{h.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="media-frame">
            <img
              src={resolvePublicMedia(mission.image)}
              alt="WorkersCompDoctorsNearMe.com healthcare provider connections"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="eyebrow">{pageData.valuesSection?.eyebrow}</span>
            <h2>{pageData.valuesSection?.title}</h2>
            <p className="lead">{pageData.valuesSection?.description}</p>
          </div>

          <div className="grid grid-3">
            {(pageData.values || []).map((val, idx) => (
              <article key={val.title || idx} className="card card-hover value-card">
                <div className="value-card-icon">
                  <img src={resolvePublicMedia(val.image)} alt={val.title} loading="lazy" />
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
              <h2>{pageData.ctaBanner?.title}</h2>
              <p>{pageData.ctaBanner?.description}</p>
            </div>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                {pageData.ctaBanner?.buttonText || 'Book Appointment'}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
