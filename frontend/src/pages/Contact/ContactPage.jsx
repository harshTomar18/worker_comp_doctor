import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import AppointmentForm from '../../components/forms/AppointmentForm';
import SocialLinks from '../../components/common/SocialLinks';
import { SITE } from '../../data/site';

export default function ContactPage() {
  return (
    <>
      <SeoHead
        title="Contact Us | Workers Comp Doctor Near Me in NYC"
        description="Have a question? Our friendly team is ready to help you Monday through Friday, 8:30 AM to 6 PM. Call +1 (516) 548-1955 or send us a message."
        canonical="https://workerscompdoctorsnearme.com/contact-us/"
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Contact Us</span>
          </nav>
          <span className="eyebrow eyebrow-dark">Connect with Us</span>
          <h1>Contact Us</h1>
          <p>
            Have a question? Our friendly team is ready to help you Monday through Friday,
            8:30 AM to 6 PM.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container split-layout">
          <div className="card">
            <h2 className="mb-6">Contact Information</h2>
            <div className="contact-info-list">
              <div className="contact-info-item">
                <span className="contact-info-icon" aria-hidden="true">
                  <Phone size={20} />
                </span>
                <div>
                  <div className="contact-info-label">Phone</div>
                  <div className="contact-info-value">
                    <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
                  </div>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-info-icon" aria-hidden="true">
                  <Mail size={20} />
                </span>
                <div>
                  <div className="contact-info-label">Email</div>
                  <div className="contact-info-value">
                    <a href={SITE.emailHref}>{SITE.email}</a>
                  </div>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-info-icon" aria-hidden="true">
                  <MapPin size={20} />
                </span>
                <div>
                  <div className="contact-info-label">Address</div>
                  <div className="contact-info-value">{SITE.address}</div>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-info-icon" aria-hidden="true">
                  <Clock size={20} />
                </span>
                <div>
                  <div className="contact-info-label">Hours</div>
                  <div className="contact-info-value">{SITE.hours}</div>
                </div>
              </div>
            </div>

            <div className="contact-social-row">
              <span className="contact-info-label">Follow Us</span>
              <SocialLinks variant="contact" showLabels />
            </div>
          </div>

          <div className="form-card form-card-compact">
            <div className="form-card-header">
              <h2>Send Us a Message</h2>
              <p className="form-note">
                We&apos;ll get back to you within one business day. If your inquiry is
                related to an appointment request, you can also use our{' '}
                <Link to="/request-an-appointment/">Appointment Request Form</Link>.
              </p>
            </div>
            <AppointmentForm submitLabel="Send Message" requireMessage />
          </div>
        </div>
      </section>
    </>
  );
}
