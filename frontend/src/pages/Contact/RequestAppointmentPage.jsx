import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Mail, Phone } from 'lucide-react';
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

          <div className="form-card form-card-compact" id="appointment-form">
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

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div className="cta-band-content">
            <h2>Still Searching for a Workers Comp Doctor Near Me?</h2>
            <p>
              After a workplace fall, a lifting injury or a construction accident, finding
              an appropriate healthcare provider is an important next step. The same goes
              for a repetitive strain injury or any other work-related accident.
              WorkersCompDoctorNearMe.com helps individuals looking for a Workers&apos;
              Compensation doctor near me connect with potential healthcare professionals.
              Give our team a call today, or use the online form if you&apos;d rather, and
              we&apos;ll help you get started.
            </p>
          </div>
          <a href="#appointment-form" className="btn btn-navy btn-pill">
            <span>Request Help Finding a Doctor</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
