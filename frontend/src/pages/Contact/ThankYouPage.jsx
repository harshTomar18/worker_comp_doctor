import { Link } from 'react-router-dom';
import { CheckCircle2, Phone } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import { SITE } from '../../data/site';

export default function ThankYouPage() {
  return (
    <>
      <SeoHead
        title="Thank You - Workers Comp Doctor Near In New York City"
        description="Your request has been successfully received. Our team of experts will review your details and connect with you within an hour."
        canonical="https://workerscompdoctorsnearme.com/thank-you/"
      />

      <section className="section">
        <div className="container">
          <div className="card centered-card text-center">
            <div className="mb-4 inline-icon-row">
              <CheckCircle2 size={48} className="hero-trust-icon" aria-hidden="true" />
            </div>
            <h1 className="mb-4">Thank You</h1>
            <p className="lead mb-6">
              Your request has been successfully received. Our team of experts will review
              your details and connect with you within an hour.
            </p>
            <div className="centered-actions">
              <a href={SITE.phoneHref} className="btn btn-primary btn-lg">
                <Phone size={18} aria-hidden="true" />
                {SITE.phoneDisplay}
              </a>
              <Link to="/" className="btn btn-outline btn-lg">
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
