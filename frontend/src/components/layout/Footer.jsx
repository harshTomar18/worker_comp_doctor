import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { FOOTER_QUICK_LINKS, NAV_LOCATIONS, SITE } from '../../data/site';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import { fetchPublicLocationPages } from '../../services/publicContentService';
import SocialLinks from '../common/SocialLinks';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { openModal } = useAppointmentModal();
  const [navLocations, setNavLocations] = useState(NAV_LOCATIONS);

  useEffect(() => {
    fetchPublicLocationPages()
      .then((list) => {
        if (!Array.isArray(list) || list.length === 0) return;
        setNavLocations(
          list.map((doc) => ({
            shortLabel: doc.name,
            path: doc.path || `/${doc.slug}/`,
          }))
        );
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo footer-logo-wrap">
              <img
                src="/images/workerscompdoctorsnearme%20logo.png"
                alt="WorkersCompDoctorsNearMe.com"
                className="brand-logo-img"
              />
            </Link>
            <p className="footer-desc">
              Helping injured workers connect with experienced orthopedic surgeons,
              chiropractors, pain management specialists, and physical therapists across
              New York.
            </p>
            <div className="footer-brand-actions mt-4">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openModal(null)}
              >
                Request Help Finding a Doctor
              </button>
              <SocialLinks variant="footer" />
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-links">
              {FOOTER_QUICK_LINKS.map((item) => (
                <li key={item.path}>
                  <Link to={item.path}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Our Locations</h3>
            <ul className="footer-links">
              <li>
                <Link to="/locations/">All Locations</Link>
              </li>
              {navLocations.slice(0, 5).map((loc) => (
                <li key={loc.path}>
                  <Link to={loc.path}>{loc.shortLabel}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Contact Information</h3>
            <div className="footer-contact-item">
              <Phone size={16} aria-hidden="true" />
              <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
            </div>
            <div className="footer-contact-item">
              <Mail size={16} aria-hidden="true" />
              <a href={SITE.emailHref}>{SITE.email}</a>
            </div>
            <div className="footer-contact-item">
              <MapPin size={16} aria-hidden="true" />
              <span>{SITE.address}</span>
            </div>
            <div className="footer-contact-item">
              <Clock size={16} aria-hidden="true" />
              <span>{SITE.hours}</span>
            </div>
          </div>
        </div>

        <p className="footer-disclaimer">{SITE.disclaimer}</p>

        <div className="footer-bottom">
          <span>
            &copy; {CURRENT_YEAR} {SITE.name}. All rights reserved.
          </span>
          <span>Workers&apos; Compensation &amp; No-Fault Doctor Connection Network</span>
        </div>
      </div>
    </footer>
  );
}
