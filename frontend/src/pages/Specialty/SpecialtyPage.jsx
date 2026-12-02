import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import { SPECIALTY_PAGE_DATA } from '../../data/pages';
import { useAppointmentModal } from '../../context/AppointmentModalContext';

export default function SpecialtyPage() {
  const { openModal } = useAppointmentModal();

  return (
    <>
      <SeoHead
        title={SPECIALTY_PAGE_DATA.seo.title}
        description={SPECIALTY_PAGE_DATA.seo.description}
        canonical={SPECIALTY_PAGE_DATA.seo.canonical}
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Specialty</span>
          </nav>
          <span className="eyebrow eyebrow-dark">{SPECIALTY_PAGE_DATA.eyebrow}</span>
          <h1>{SPECIALTY_PAGE_DATA.title}</h1>
          <p>{SPECIALTY_PAGE_DATA.intro}</p>
        </div>
      </section>

      {SPECIALTY_PAGE_DATA.items.map((item, idx) => (
        <section
          key={item.id}
          className={`section ${idx % 2 === 0 ? 'section-surface' : ''}`}
        >
          <div
            className={`container split-layout-equal ${
              idx % 2 === 1 ? 'split-reverse' : ''
            }`}
          >
            <div>
              <span className="eyebrow">{item.eyebrow}</span>
              <h2 className="mt-4 mb-4">{item.title}</h2>
              <p className="lead mb-4">{item.subtitle}</p>
              {item.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <div className="mt-6">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => openModal(null)}
                >
                  Request Appointment
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="media-frame">
              <img src={item.image} alt={item.title} loading="lazy" />
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
