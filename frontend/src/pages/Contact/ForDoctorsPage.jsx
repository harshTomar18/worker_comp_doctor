import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';
import FaqAccordion from '../../components/common/FaqAccordion';
import { API_BASE_URL } from '../../config/apiConfig';
import { SITE } from '../../data/site';
import { fetchPublicMaster } from '../../services/publicContentService';
import { formatUsPhone } from '../../utils/formValidation';
import { getUtmParams } from '../../utils/utm';

const SUPPORT_CARDS = [
  {
    icon: Users,
    title: 'Qualified Work Injury Inquiries',
    description:
      'Connect directly with injured workers across New York looking for board-certified specialists who accept Workers’ Compensation and No-Fault claims.',
  },
  {
    icon: MapPin,
    title: 'Borough & County Directory Exposure',
    description:
      'Appear in dedicated location and specialty searches across Manhattan, Brooklyn, Queens, the Bronx, Staten Island, and Long Island.',
  },
  {
    icon: CalendarCheck,
    title: 'Direct Clinic Scheduling Flow',
    description:
      'Receive structured appointment and callback requests routed straight to your practice intake team with zero middleman friction.',
  },
];

const ADVANTAGE_CARDS = [
  {
    icon: Stethoscope,
    title: 'Dedicated Specialist Profiles',
    description:
      'Showcase your credentials, board certifications, clinic locations, languages spoken, and accepted injury case types.',
  },
  {
    icon: ShieldCheck,
    title: 'Workers’ Comp & No-Fault Alignment',
    description:
      'Built specifically for practices experienced in NYS Workers’ Compensation Board authorization, C-4 reporting, and lien or no-fault documentation.',
  },
  {
    icon: Building2,
    title: 'Multi-Specialty Visibility',
    description:
      'Ideal for orthopedics, pain management, neurology, physical therapy, chiropractic, and diagnostic imaging practices.',
  },
  {
    icon: ClipboardCheck,
    title: 'Simple Enrollment Review',
    description:
      'Submit your clinic details once; our directory team verifies your credentials and activates your listing promptly.',
  },
];

const PARTICIPATION_GUIDELINES = [
  {
    title: 'Active NYS Licensure & WCB Standing',
    detail:
      'Current New York State medical license and good standing with the NYS Workers’ Compensation Board (where applicable).',
  },
  {
    title: 'Work Injury & No-Fault Experience',
    detail:
      'Proven clinical experience treating workplace injuries, repetitive strain trauma, and motor vehicle (No-Fault) claims.',
  },
  {
    title: 'Responsive Intake & Scheduling',
    detail:
      'Dedicated front-desk or intake contact able to follow up promptly on patient appointment requests.',
  },
  {
    title: 'Verified Clinic & Coverage Details',
    detail:
      'Accurate clinic address, direct phone number, specialty scope, and accepted insurance / case types.',
  },
];

const INSURANCE_OPTIONS = [
  'Workers’ Compensation',
  'No-Fault / Auto Accident',
  'Major Medical / PPO',
  'Medicare / Medicaid',
  'Lien / Attorney Cases',
];

const DEFAULT_SPECIALTIES = [
  'Orthopedic Surgery',
  'Pain Management',
  'Neurology',
  'Physical Medicine & Rehabilitation',
  'Physical Therapy',
  'Chiropractic Care',
  'Sports Medicine',
  'Diagnostic Imaging / MRI',
];

const DEFAULT_LOCATIONS = [
  'Manhattan',
  'Brooklyn',
  'Queens',
  'Bronx',
  'Staten Island',
  'Long Island',
  'Westchester',
];

const DOCTOR_FAQS = [
  {
    q: 'Who can apply to join the WorkersCompDoctorsNearMe.com directory?',
    a: '<p>Licensed physicians, surgeons, physical therapists, chiropractors, pain management specialists, neurologists, and multi-specialty clinics in New York that treat Workers’ Compensation or No-Fault injury patients are welcome to apply.</p>',
  },
  {
    q: 'How long does directory review and onboarding take?',
    a: '<p>Once you submit the Doctor &amp; Clinic Directory Application below, our onboarding team reviews your practice details and reaches out within 1–2 business days to confirm profile details and activation.</p>',
  },
  {
    q: 'Can we list multiple clinic locations or multiple specialists?',
    a: '<p>Yes. Mention any additional practice locations or providers in the Practice Details &amp; Notes field, and our team will coordinate multi-location or group profile setup.</p>',
  },
  {
    q: 'How do patient appointment requests reach our clinic?',
    a: '<p>Patient inquiries and appointment requests are routed directly to your designated intake email or phone line so your staff can schedule evaluations without delay.</p>',
  },
];

const INITIAL_FORM = {
  doctorName: '',
  clinicName: '',
  email: '',
  phone: '',
  specialty: '',
  location: '',
  insuranceAccepted: ['Workers’ Compensation'],
  notes: '',
};

export default function ForDoctorsPage() {
  const uid = useId();
  const [form, setForm] = useState(INITIAL_FORM);
  const [specialties, setSpecialties] = useState(DEFAULT_SPECIALTIES);
  const [locations, setLocations] = useState(DEFAULT_LOCATIONS);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublicMaster('specialty').catch(() => []),
      fetchPublicMaster('location').catch(() => []),
    ]).then(([specRows, locRows]) => {
      if (!active) return;
      if (Array.isArray(specRows) && specRows.length > 0) {
        setSpecialties(specRows.map((r) => r.name).filter(Boolean));
      }
      if (Array.isArray(locRows) && locRows.length > 0) {
        setLocations(locRows.map((r) => r.name).filter(Boolean));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleFieldChange = (field) => (e) => {
    const raw = e.target.value;
    const value = field === 'phone' ? formatUsPhone(raw) : raw;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const toggleInsurance = (option) => {
    setForm((prev) => {
      const exists = prev.insuranceAccepted.includes(option);
      const next = exists
        ? prev.insuranceAccepted.filter((item) => item !== option)
        : [...prev.insuranceAccepted, option];
      return { ...prev, insuranceAccepted: next };
    });
  };

  const validate = () => {
    const next = {};
    if (!form.doctorName.trim()) next.doctorName = 'Doctor name is required.';
    if (!form.clinicName.trim()) next.clinicName = 'Practice or clinic name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email address is required.';
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Valid 10-digit phone number is required.';
    }
    if (!form.specialty.trim()) next.specialty = 'Please select a primary specialty.';
    if (!form.location.trim()) next.location = 'Please select a primary borough or location.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/doctor-inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
          formName: 'Doctor Directory Application',
          utm: getUtmParams(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Unable to submit application.');
      }
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit application right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="For Doctors & Clinics | Join WorkersCompDoctorsNearMe.com"
        description="Apply to join our New York Workers’ Compensation and No-Fault doctor directory. Connect with injured workers seeking board-certified specialists across NYC and Long Island."
        canonicalPath="/for-doctors/"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'For Doctors & Clinics', url: '/for-doctors/' },
        ]}
      />

      <section className="page-banner">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>For Doctors &amp; Clinics</span>
          </nav>
          <span className="eyebrow eyebrow-dark">Provider Directory</span>
          <h1>For Doctors &amp; Clinics</h1>
          <p>
            Join New York’s trusted Workers’ Compensation &amp; No-Fault specialist directory and
            connect with injured workers actively seeking qualified care in your borough.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>How Our Provider Directory Supports Your Practice</h2>
            <p className="text-muted">
              Built to help Workers’ Compensation and No-Fault clinics reach patients who need
              timely, specialized evaluation and treatment.
            </p>
          </div>
          <div className="grid grid-3">
            {SUPPORT_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="card doctor-feature-card">
                  <div className="specialty-card-icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3>{item.title}</h3>
                  <p className="text-muted">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
          <div className="section-header">
            <h2>Directory Advantages for Participating Clinics</h2>
            <p className="text-muted">
              Designed around the workflows of New York orthopedic, pain management, neurology,
              rehabilitation, and chiropractic practices.
            </p>
          </div>
          <div className="grid grid-4">
            {ADVANTAGE_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="card doctor-feature-card">
                  <div className="specialty-card-icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p className="text-muted">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split-layout split-layout-top">
          <div className="guidelines-col">
            <span className="eyebrow mb-3">Network Standards</span>
            <h2 className="mb-3">Provider Participation Guidelines</h2>
            <p className="text-muted mb-5" style={{ fontSize: 'var(--text-sm)' }}>
              To ensure injured workers receive timely, reliable care, participating specialists and
              clinics meet four core standards:
            </p>
            <ul className="guideline-list">
              {PARTICIPATION_GUIDELINES.map((item) => (
                <li key={item.title} className="guideline-item">
                  <CheckCircle2 size={18} className="guideline-icon" aria-hidden="true" />
                  <span>
                    <span className="guideline-title">{item.title}:</span>{' '}
                    <span className="guideline-detail">{item.detail}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="card guidelines-card-accent">
              <h3 className="mb-2">Onboarding a Multi-Location Group?</h3>
              <p className="text-muted">
                If your practice has multiple offices or physicians, note your clinic count and
                specialties in the form and our provider relations team will set up your group
                listing together.
              </p>
            </div>

            <div className="guidelines-meta-row">
              <div className="guidelines-meta-card">
                <div className="guidelines-meta-label">Review Turnaround</div>
                <div className="guidelines-meta-value">1–2 Business Days</div>
              </div>
              <div className="guidelines-meta-card">
                <div className="guidelines-meta-label">Provider Support</div>
                <div className="guidelines-meta-value">
                  <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
                </div>
              </div>
            </div>
          </div>

          <div className="form-card form-card-compact">
            <div className="form-card-header">
              <h2>Doctor &amp; Clinic Directory Application</h2>
              <p className="form-note">
                Complete the form below and our provider relations team will review your clinic
                profile.
              </p>
            </div>

            {submitted ? (
              <div className="card" style={{ borderColor: 'var(--color-secondary)', background: 'var(--color-secondary-soft)' }}>
                <h3 className="mb-2" style={{ color: 'var(--color-secondary-dark)' }}>
                  Application Received
                </h3>
                <p className="mb-4" style={{ color: 'var(--color-text)' }}>
                  Thank you for applying to join WorkersCompDoctorsNearMe.com. Our team has
                  received your practice details and will follow up within 1–2 business days.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSubmitted(false)}
                >
                  Submit Another Application
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {submitError && (
                  <p className="form-error mb-4" role="alert">
                    {submitError}
                  </p>
                )}

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor={`${uid}-doctorName`}>
                      Doctor Name *
                    </label>
                    <input
                      id={`${uid}-doctorName`}
                      type="text"
                      className={`form-control${errors.doctorName ? ' form-control-error' : ''}`}
                      placeholder="Dr. Jane Smith, MD"
                      value={form.doctorName}
                      onChange={handleFieldChange('doctorName')}
                      required
                    />
                    {errors.doctorName && <span className="form-error">{errors.doctorName}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor={`${uid}-clinicName`}>
                      Practice / Clinic Name *
                    </label>
                    <input
                      id={`${uid}-clinicName`}
                      type="text"
                      className={`form-control${errors.clinicName ? ' form-control-error' : ''}`}
                      placeholder="Metro Orthopedic & Spine"
                      value={form.clinicName}
                      onChange={handleFieldChange('clinicName')}
                      required
                    />
                    {errors.clinicName && <span className="form-error">{errors.clinicName}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor={`${uid}-email`}>
                      Email Address *
                    </label>
                    <input
                      id={`${uid}-email`}
                      type="email"
                      className={`form-control${errors.email ? ' form-control-error' : ''}`}
                      placeholder="intake@yourclinic.com"
                      value={form.email}
                      onChange={handleFieldChange('email')}
                      required
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor={`${uid}-phone`}>
                      Phone Number *
                    </label>
                    <input
                      id={`${uid}-phone`}
                      type="tel"
                      className={`form-control${errors.phone ? ' form-control-error' : ''}`}
                      placeholder="(555) 123-4567"
                      value={form.phone}
                      onChange={handleFieldChange('phone')}
                      required
                    />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor={`${uid}-specialty`}>
                      Primary Specialty *
                    </label>
                    <select
                      id={`${uid}-specialty`}
                      className={`form-control${errors.specialty ? ' form-control-error' : ''}`}
                      value={form.specialty}
                      onChange={handleFieldChange('specialty')}
                      required
                    >
                      <option value="">Select Specialty</option>
                      {specialties.map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </select>
                    {errors.specialty && <span className="form-error">{errors.specialty}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor={`${uid}-location`}>
                      Primary Borough / Location *
                    </label>
                    <select
                      id={`${uid}-location`}
                      className={`form-control${errors.location ? ' form-control-error' : ''}`}
                      value={form.location}
                      onChange={handleFieldChange('location')}
                      required
                    >
                      <option value="">Select Location</option>
                      {locations.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    {errors.location && <span className="form-error">{errors.location}</span>}
                  </div>

                  <div className="form-group form-group-full">
                    <span className="form-label">Insurance / Case Types Accepted</span>
                    <div className="checkbox-group">
                      {INSURANCE_OPTIONS.map((option) => (
                        <label key={option} className="checkbox-pill">
                          <input
                            type="checkbox"
                            checked={form.insuranceAccepted.includes(option)}
                            onChange={() => toggleInsurance(option)}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group form-group-full">
                    <label className="form-label" htmlFor={`${uid}-notes`}>
                      Practice Details &amp; Notes
                    </label>
                    <textarea
                      id={`${uid}-notes`}
                      rows={2}
                      className="form-control"
                      placeholder="Additional clinic locations, languages spoken, WCB authorization details, or preferred contact person..."
                      value={form.notes}
                      onChange={handleFieldChange('notes')}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block mt-3"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting Application...' : 'Submit Directory Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
          <div className="section-header">
            <h2>Questions About Joining the Network?</h2>
            <p className="text-muted">
              Answers to common questions from physicians, practice managers, and clinic groups.
            </p>
          </div>
          <FaqAccordion items={DOCTOR_FAQS} />
        </div>
      </section>
    </>
  );
}
