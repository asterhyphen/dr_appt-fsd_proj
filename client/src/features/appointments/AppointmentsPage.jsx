import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../shared/api/httpClient';
import { Alert, EmptyState, LoadingState, StatusBadge } from '../../shared/ui/Feedback';
import { CalendarIcon, ClockIcon } from '../../shared/ui/Icons';
import { cancelAppointment, fetchMyAppointments } from './appointments.api';
import './AppointmentsPage.css';

export function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const items = await fetchMyAppointments();
      setAppointments(items);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load appointments'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  async function handleCancel(appointmentId) {
    setCancellingId(appointmentId);
    setError('');
    setNotice('');
    try {
      const updated = await cancelAppointment(appointmentId);
      setAppointments((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice('Appointment cancelled. The time slot is now open again.');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to cancel appointment'));
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <span className="eyebrow-dot" />
            <span>Patient visits</span>
          </div>
          <h1 className="page-title">
            <span className="title-muted">Your scheduled</span> appointments
          </h1>
          <p className="page-subtitle">
            Review upcoming bookings or cancel a visit to make the slot available again
          </p>
        </div>
        <Link to="/doctors" className="btn btn-primary btn-sm">
          Book another slot
        </Link>
      </div>

      <Alert
        variant="error"
        message={error}
        action={
          !loading ? (
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadAppointments}>
              Retry
            </button>
          ) : null
        }
      />
      <Alert variant="success" message={notice} />

      {loading ? (
        <LoadingState label="Loading appointments" />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments yet"
          description="Choose a doctor and pick an available time slot to schedule your first visit."
          action={
            <Link to="/doctors" className="btn btn-primary">
              Browse doctors
            </Link>
          }
        />
      ) : (
        <div className="appointments-list">
          {appointments.map((item, index) => {
            const isBooked = item.status === 'booked';
            const isCancelling = cancellingId === item.id;
            const indexLabel = String(index + 1).padStart(2, '0');

            return (
              <article
                key={item.id}
                className="appointment-row"
                style={{ '--item-index': Math.min(index, 8) }}
              >
                <div className="appointment-info">
                  <div className="appointment-top">
                    <span className="appointment-index">{indexLabel}</span>
                    <h2 className="appointment-doctor">
                      {item.doctor?.name || 'Doctor'}
                    </h2>
                    {item.doctor?.specialty ? (
                      <span className="appointment-specialty">{item.doctor.specialty}</span>
                    ) : null}
                  </div>

                  <div className="appointment-meta tabular-nums">
                    <span className="appointment-meta-item">
                      <CalendarIcon size={15} />
                      <span>{item.date}</span>
                    </span>
                    <span className="appointment-meta-item">
                      <ClockIcon size={15} />
                      <span>{item.time}</span>
                    </span>
                  </div>
                </div>

                <div className="appointment-actions">
                  <StatusBadge status={item.status} />
                  {isBooked ? (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      disabled={isCancelling}
                      onClick={() => handleCancel(item.id)}
                    >
                      {isCancelling ? 'Cancelling...' : 'Cancel'}
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
