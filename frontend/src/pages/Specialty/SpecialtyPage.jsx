import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import { SPECIALTY_PAGE_DATA } from '../../data/pages';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import {
  fetchPublicPageContent,
  resolvePublicMedia,
} from '../../services/publicContentService';

export default function SpecialtyPage() {
  const { openModal } = useAppointmentModal();
  const [pageData, setPageData] = useState(SPECIALTY_PAGE_DATA);

  useEffect(() => {
    fetchPublicPageContent('specialty')
      .then((data) => {
        if (data && typeof data === 'object') {
          setPageData((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {});
  }, []);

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
        title={pageData.seo?.title || SPECIALTY_PAGE_DATA.seo.title}
        description={pageData.seo?.description || SPECIALTY_PAGE_DATA.seo.description}
        keywords={pageData.seo?.keywords || ''}
        canonical={pageData.seo?.canonical || SPECIALTY_PAGE_DATA.seo.canonical}
        schema={customSchema}
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Specialty</span>
          </nav>
          <span className="eyebrow eyebrow-dark">{pageData.eyebrow}</span>
          <h1>{pageData.title}</h1>
          <p>{pageData.intro}</p>
        </div>
      </section>

      {(pageData.items || []).map((item, idx) => (
        <section
          key={item.id || item.title || idx}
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
              {(item.paragraphs || []).map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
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
              <img src={resolvePublicMedia(item.image)} alt={item.title} loading="lazy" />
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
