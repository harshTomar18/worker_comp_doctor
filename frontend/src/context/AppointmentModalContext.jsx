import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useState } from 'react';
import { X } from 'lucide-react';

const AppointmentForm = lazy(() => import('../components/forms/AppointmentForm'));

const AppointmentModalContext = createContext(null);

export function AppointmentModalProvider({ children }) {
  const [modalState, setModalState] = useState({
    open: false,
    doctor: null,
    callAfterSubmit: false,
  });

  const openModal = useCallback((doctor = null, options = {}) => {
    setModalState({
      open: true,
      doctor,
      callAfterSubmit: Boolean(options?.callAfterSubmit),
    });
  }, []);

  const closeModal = useCallback(() => {
    setModalState({ open: false, doctor: null, callAfterSubmit: false });
  }, []);

  useEffect(() => {
    if (!modalState.open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalState.open, closeModal]);

  return (
    <AppointmentModalContext.Provider value={{ openModal, closeModal }}>
      {children}
      {modalState.open && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="appointment-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="modal-dialog">
            <button
              type="button"
              className="modal-close"
              onClick={closeModal}
              aria-label="Close appointment request modal"
            >
              <X size={20} />
            </button>
            <div className="form-card-header">
              <h2 id="appointment-modal-title">Find Workers Comp Doctors Near You</h2>
              {modalState.doctor ? (
                <p className="form-note">
                  Requesting connection with <strong>{modalState.doctor.name}</strong> (
                  {modalState.doctor.specialty} — {modalState.doctor.location})
                </p>
              ) : (
                <p className="form-note">
                  Doctor appointments are subject to availability.
                </p>
              )}
            </div>
            <Suspense fallback={<div style={{ padding: '1rem 0' }}>Loading form...</div>}>
              <AppointmentForm
                doctorName={modalState.doctor?.name}
                doctorPhone={modalState.doctor?.phone || ''}
                callAfterSubmit={modalState.callAfterSubmit}
                onSuccess={closeModal}
              />
            </Suspense>
          </div>
        </div>
      )}
    </AppointmentModalContext.Provider>
  );
}

export function useAppointmentModal() {
  const ctx = useContext(AppointmentModalContext);
  if (!ctx) {
    throw new Error('useAppointmentModal must be used within AppointmentModalProvider');
  }
  return ctx;
}
