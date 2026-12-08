import { BadgeCheck, MapPin, Phone } from 'lucide-react';
import { useAppointmentModal } from '../../context/AppointmentModalContext';
import {
  resolvePublicMedia,
  trackProviderClick,
} from '../../services/publicContentService';

export default function ProviderCard({ provider }) {
  const { openModal } = useAppointmentModal();

  return (
    <article className="provider-card">
      <div className="provider-card-media">
        <img
          src={resolvePublicMedia(provider.image)}
          alt={`${provider.name} - ${provider.specialty} in ${provider.location}`}
          loading="lazy"
          decoding="async"
          width="540"
          height="480"
        />
        {provider.verified && (
          <span className="provider-badge-verified">
            <BadgeCheck size={14} aria-hidden="true" />
            Verified
          </span>
        )}
        <span className="provider-badge-location">{provider.location}</span>
      </div>

      <div className="provider-card-body">
        <span className="provider-specialty">{provider.specialty}</span>
        <h3 className="provider-name">{provider.name}</h3>
        <p className="provider-address">
          <MapPin size={15} aria-hidden="true" />
          <span>{provider.address}</span>
        </p>

        <div className="provider-tags">
          {provider.insurance.map((ins) => (
            <span key={ins} className="tag-pill tag-pill-accent">
              {ins}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={() => {
              trackProviderClick(provider, 'book_appointment');
              openModal(provider);
            }}
          >
            Book Appointment
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ paddingInline: '0.85rem', flexShrink: 0 }}
            aria-label={`Book and call ${provider.name}`}
            title={`Book & Call ${provider.name}`}
            onClick={() => {
              trackProviderClick(provider, 'call');
              openModal(provider, { callAfterSubmit: true });
            }}
          >
            <Phone size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
