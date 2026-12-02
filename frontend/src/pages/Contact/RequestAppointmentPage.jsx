import { Link } from 'react-router-dom';
import { Clock, Mail, Phone } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import AppointmentForm from '../../components/forms/AppointmentForm';
import { SITE } from '../../data/site';

export default function RequestAppointmentPage() {
  return (
    <>
      <SeoHead
        title="Workers Comp Doctor Near Me in NYC | Req Appointment"
        description="Connect with experienced injury specialists quickly and get the personalized care you need for a smooth recovery. Submit an appointment request online."
        canonical="https://workerscompdoctorsnearme.com/request-an-appointment/"
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Request An Appointment</span>
          </nav>
          <span className="eyebrow eyebrow-dark">Start Recovery</span>
          <h1>Request An Appointment</h1>
          <p>
            Connect with experienced injury specialists quickly and get the personalized
            care you need for a smooth recovery.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container split-layout">
          <div className="card">
            <h2 className="mb-4">We&apos;re Here to Help</h2>
            <p className="text-muted mb-6">
              Fill out the form to get started, or reach out to our team directly during
              normal business hours.
            </p>
            <div className="contact-info-list">
              <div className="contact-info-item">
                <span className="contact-info-icon" aria-hidden="true">
                  <Phone size={20} />
                </span>
                <div>
                  <div className="contact-info-label">Phone</div>
                  <div className="contact-info-value">
                    <a href={SITE.appointmentPhoneHref}>
                      {SITE.appointmentPhoneDisplay}
                    </a>{' '}
                    / <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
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
                  <Clock size={20} />
                </span>
                <div>
                  <div className="contact-info-label">Hours</div>
                  <div className="contact-info-value">{SITE.hours}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="form-card">
            <div className="form-card-header">
              <h2>Need an Appointment?</h2>
              <p className="form-note">
                Fill out the form below to get started! One of our friendly and
                knowledgeable team members will promptly reach out to you during our normal
                business hours.
              </p>
            </div>
            <AppointmentForm submitLabel="Submit Request" />
          </div>
        </div>
      </section>
    </>
  );
}
