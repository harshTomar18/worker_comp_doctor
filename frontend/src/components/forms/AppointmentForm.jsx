import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { submitAppointmentRequest } from '../../services/appointmentService';
import { SITE } from '../../data/site';
import {
  formatUsPhone,
  getTodayIsoDate,
  validateAppointmentField,
  validateAppointmentForm,
} from '../../utils/formValidation';

const INITIAL_VALUES = {
  name: '',
  phone: '',
  email: '',
  accidentDate: '',
  zipCode: '',
  hasAttorney: '',
  message: '',
};

export default function AppointmentForm({
  submitLabel = 'Submit Request',
  showMessage = true,
  requireMessage = false,
  doctorName = '',
  doctorPhone = '',
  callAfterSubmit = false,
  onSuccess,
}) {
  const uid = useId();
  const navigate = useNavigate();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const maxDate = getTodayIsoDate();

  const handleChange = (field) => (e) => {
    const raw = e.target.value;
    const val = field === 'phone' ? formatUsPhone(raw) : raw;
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      const nextErr = validateAppointmentField(field, val, requireMessage);
      setErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
  };

  const handleBlur = (field) => () => {
    const err = validateAppointmentField(field, values[field], requireMessage);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const nextErrors = validateAppointmentForm(values, requireMessage);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await submitAppointmentRequest({
        ...values,
        doctorName,
        doctorPhone,
      });
      setValues(INITIAL_VALUES);
      setErrors({});
      if (callAfterSubmit) {
        const rawTarget = doctorPhone || SITE.phoneHref || SITE.phoneDisplay;
        const cleanTel = String(rawTarget)
          .replace(/^tel:/i, '')
          .replace(/[^\d+]/g, '');
        if (cleanTel) {
          window.location.href = `tel:${cleanTel}`;
        }
      }
      if (onSuccess) onSuccess();
      navigate('/thank-you/');
    } catch (err) {
      setSubmitError(
        err.message ||
          `We could not send your request online. Please call ${SITE.phoneDisplay} for immediate assistance.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {submitError && (
        <div className="alert alert-error" role="alert">
          {submitError}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor={`${uid}-name`}>
            Full Name *
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            autoComplete="name"
            className={`form-control ${errors.name ? 'form-control-error' : ''}`}
            placeholder="Your full name"
            value={values.name}
            onChange={handleChange('name')}
            onBlur={handleBlur('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${uid}-name-err` : undefined}
            required
          />
          {errors.name && (
            <span id={`${uid}-name-err`} className="form-error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${uid}-phone`}>
            Phone Number *
          </label>
          <input
            id={`${uid}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            className={`form-control ${errors.phone ? 'form-control-error' : ''}`}
            placeholder="(555) 123-4567"
            value={values.phone}
            onChange={handleChange('phone')}
            onBlur={handleBlur('phone')}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
            required
          />
          {errors.phone && (
            <span id={`${uid}-phone-err`} className="form-error" role="alert">
              {errors.phone}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${uid}-email`}>
            Email Address *
          </label>
          <input
            id={`${uid}-email`}
            type="email"
            autoComplete="email"
            className={`form-control ${errors.email ? 'form-control-error' : ''}`}
            placeholder="you@example.com"
            value={values.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${uid}-email-err` : undefined}
            required
          />
          {errors.email && (
            <span id={`${uid}-email-err`} className="form-error" role="alert">
              {errors.email}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${uid}-zip`}>
            Zip Code *
          </label>
          <input
            id={`${uid}-zip`}
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            className={`form-control ${errors.zipCode ? 'form-control-error' : ''}`}
            placeholder="e.g. 10001"
            value={values.zipCode}
            onChange={handleChange('zipCode')}
            onBlur={handleBlur('zipCode')}
            aria-invalid={Boolean(errors.zipCode)}
            aria-describedby={errors.zipCode ? `${uid}-zip-err` : undefined}
            required
          />
          {errors.zipCode && (
            <span id={`${uid}-zip-err`} className="form-error" role="alert">
              {errors.zipCode}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${uid}-date`}>
            Date of Accident *
          </label>
          <input
            id={`${uid}-date`}
            type="date"
            max={maxDate}
            min="1920-01-01"
            className={`form-control ${errors.accidentDate ? 'form-control-error' : ''}`}
            value={values.accidentDate}
            onChange={handleChange('accidentDate')}
            onBlur={handleBlur('accidentDate')}
            aria-invalid={Boolean(errors.accidentDate)}
            aria-describedby={errors.accidentDate ? `${uid}-date-err` : undefined}
            required
          />
          {errors.accidentDate && (
            <span id={`${uid}-date-err`} className="form-error" role="alert">
              {errors.accidentDate}
            </span>
          )}
        </div>

        <div className="form-group">
          <span className="form-label">Do You Have an Attorney? *</span>
          <div className="radio-group" role="radiogroup" aria-label="Do you have an attorney?">
            <label className="radio-label">
              <input
                type="radio"
                name={`${uid}-attorney`}
                value="Yes"
                checked={values.hasAttorney === 'Yes'}
                onChange={handleChange('hasAttorney')}
              />
              Yes
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name={`${uid}-attorney`}
                value="No"
                checked={values.hasAttorney === 'No'}
                onChange={handleChange('hasAttorney')}
              />
              No
            </label>
          </div>
          {errors.hasAttorney && (
            <span className="form-error" role="alert">
              {errors.hasAttorney}
            </span>
          )}
        </div>

        {showMessage && (
          <div className="form-group form-group-full">
            <label className="form-label" htmlFor={`${uid}-message`}>
              Injury / Message {requireMessage ? '*' : '(Optional)'}
            </label>
            <textarea
              id={`${uid}-message`}
              className={`form-control ${errors.message ? 'form-control-error' : ''}`}
              rows={3}
              placeholder="Briefly describe your injury or what you need help with."
              value={values.message}
              onChange={handleChange('message')}
              onBlur={handleBlur('message')}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? `${uid}-msg-err` : undefined}
              required={requireMessage}
            />
            {errors.message && (
              <span id={`${uid}-msg-err`} className="form-error" role="alert">
                {errors.message}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <button
          type="submit"
          className="btn btn-primary btn-lg btn-block"
          disabled={submitting}
        >
          {submitting ? 'Submitting Request...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
