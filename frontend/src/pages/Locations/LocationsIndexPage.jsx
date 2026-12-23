import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import { NAV_LOCATIONS } from '../../data/site';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import { fetchPublicLocationPages } from '../../services/publicContentService';

export default function LocationsIndexPage() {
  const { openModal } = useAppointmentModal();
  const [locations, setLocations] = useState(
    NAV_LOCATIONS.map((n) => ({
      name: n.shortLabel,
      path: n.path,
      description: `Connect with board-certified Workers' Compensation and No-Fault doctors in ${n.shortLabel}.`,
    }))
  );

  useEffect(() => {
    fetchPublicLocationPages()
      .then((list) => {
        if (!Array.isArray(list) || list.length === 0) return;
        setLocations(
          list.map((doc) => ({
            name: doc.name,
            path: doc.path || `/${doc.slug}/`,
            description:
              doc.seo?.description ||
              doc.hero?.description ||
              `Connect with experienced Workers' Compensation doctors and specialists in ${doc.name}.`,
          }))
        );
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <SeoHead
        title="Our Locations | Workers Comp Doctor Near Me in NYC"
        description="Explore all New York boroughs and regions served by WorkersCompDoctorsNearMe.com including Queens, Brooklyn, Bronx, Manhattan, Staten Island, and Westchester."
        canonicalPath="/locations/"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Locations', url: '/locations/' },
        ]}
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Locations</span>
          </nav>
          <span className="eyebrow eyebrow-dark">Service Areas</span>
          <h1>Workers&apos; Compensation Doctors by Location</h1>
          <p>
            Find experienced Workers&apos; Compensation and No-Fault specialists across New
            York City boroughs, Long Island, and surrounding counties.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {locations.map((loc) => (
              <article key={loc.path} className="card card-hover doctor-feature-card">
                <div className="specialty-card-icon" aria-hidden="true">
                  <MapPin size={22} />
                </div>
                <h3>{loc.name}</h3>
                <p className="text-muted mb-4">{loc.description}</p>
                <div style={{ marginTop: 'auto' }}>
                  <Link to={loc.path} className="btn btn-outline btn-sm">
                    <span>View {loc.name} Doctors</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Need Help Finding a Doctor Near You?</h2>
              <p>
                Submit a quick appointment request and our team will connect you with an
                appropriate specialist near your location.
              </p>
            </div>
            <div className="cta-banner-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => openModal(null)}
              >
                Request Appointment
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
