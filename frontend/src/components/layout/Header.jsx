import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { MAIN_NAV, NAV_LOCATIONS, SITE } from '../../data/site';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import { fetchPublicLocationPages } from '../../services/publicContentService';
import LanguageSwitcher from '../common/LanguageSwitcher';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [locationsOpen, setLocationsOpen] = useState(false);
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
  const [navLocations, setNavLocations] = useState(NAV_LOCATIONS);
  const { openModal } = useAppointmentModal();

  useEffect(() => {
    fetchPublicLocationPages()
      .then((list) => {
        if (!Array.isArray(list) || list.length === 0) return;
        const labelByPath = new Map(NAV_LOCATIONS.map((n) => [n.path, n.label]));
        setNavLocations(
          list.map((doc) => {
            const path = doc.path || `/${doc.slug}/`;
            return {
              label:
                labelByPath.get(path) ||
                `Workers Comp Doctor Near Me in ${doc.name}`,
              shortLabel: doc.name,
              path,
            };
          })
        );
      })
      .catch(() => {});
  }, []);

  const closeMobile = () => {
    setMobileOpen(false);
    setLocationsOpen(false);
  };

  return (
    <>
      <div className="top-bar">
        <div className="container top-bar-inner">
          <span className="top-bar-tagline">
            Serving NYC Boroughs, Westchester &amp; Tri-State Injured Workers
          </span>
          <div className="top-bar-links">
            <a className="top-bar-link" href={SITE.phoneHref}>
              <Phone size={13} aria-hidden="true" />
              <span>{SITE.phoneDisplay}</span>
            </a>
            <a className="top-bar-link top-bar-email" href={SITE.emailHref}>
              <Mail size={13} aria-hidden="true" />
              <span>{SITE.email}</span>
            </a>
            <div className="top-bar-social" aria-label="Social Media">
              <a
                className="top-bar-social-link"
                href={SITE.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                className="top-bar-social-link"
                href={SITE.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
            <LanguageSwitcher variant="topbar" />
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-logo" onClick={closeMobile}>
            <img
              src="/images/workerscompdoctorsnearme%20logo.png"
              alt="WorkersCompDoctorsNearMe.com"
              className="brand-logo-img"
            />
          </Link>

          <nav className="nav-desktop" aria-label="Primary Navigation">
            <ul className="nav-list">
              {MAIN_NAV.map((item) =>
                item.children ? (
                  <li
                    key={item.label}
                    className={`nav-item ${desktopDropdownOpen ? 'open' : ''}`}
                    onMouseEnter={() => setDesktopDropdownOpen(true)}
                    onMouseLeave={() => setDesktopDropdownOpen(false)}
                  >
                    <button
                      type="button"
                      className="nav-link"
                      aria-haspopup="true"
                      aria-expanded={desktopDropdownOpen}
                      onClick={() => setDesktopDropdownOpen((prev) => !prev)}
                    >
                      <span>{item.label}</span>
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    <div className="nav-dropdown" role="menu">
                      {navLocations.map((loc) => (
                        <NavLink
                          key={loc.path}
                          to={loc.path}
                          className={({ isActive }) =>
                            `nav-dropdown-link ${isActive ? 'active' : ''}`
                          }
                          role="menuitem"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            setDesktopDropdownOpen(false);
                          }}
                        >
                          <span>{loc.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  </li>
                ) : (
                  <li key={item.path} className="nav-item">
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? 'active' : ''}`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                )
              )}
            </ul>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openModal(null)}
            >
              Request Appointment
            </button>
          </nav>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
          <nav aria-label="Mobile Navigation">
            <ul className="mobile-nav-list">
              <li>
                <Link to="/" className="mobile-nav-link" onClick={closeMobile}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about-us/" className="mobile-nav-link" onClick={closeMobile}>
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/provider-network/"
                  className="mobile-nav-link"
                  onClick={closeMobile}
                >
                  Provider Network
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className="mobile-nav-link"
                  aria-expanded={locationsOpen}
                  onClick={() => setLocationsOpen((prev) => !prev)}
                >
                  <span>Our Locations</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
                {locationsOpen && (
                  <div className="mobile-subnav">
                    {navLocations.map((loc) => (
                      <Link key={loc.path} to={loc.path} onClick={closeMobile}>
                        {loc.label}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
              <li>
                <Link to="/blogs/" className="mobile-nav-link" onClick={closeMobile}>
                  Blogs
                </Link>
              </li>
              <li>
                <Link to="/contact-us/" className="mobile-nav-link" onClick={closeMobile}>
                  Contact Us
                </Link>
              </li>
            </ul>

            <div className="mt-4">
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  closeMobile();
                  openModal(null);
                }}
              >
                Request Appointment
              </button>
              <LanguageSwitcher variant="mobile" />
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
