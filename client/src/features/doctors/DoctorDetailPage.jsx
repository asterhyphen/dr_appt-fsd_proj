import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getErrorMessage } from '../../shared/api/httpClient';
import { Alert, EmptyState, LoadingState } from '../../shared/ui/Feedback';
import { ArrowLeftIcon } from '../../shared/ui/Icons';
import { bookAppointment } from '../appointments/appointments.api';
import { fetchDoctorSlots } from './doctors.api';
import './DoctorDetailPage.css';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function DoctorDetailPage() {
  const { id: doctorId } = useParams();

  const [date, setDate] = useState(getTodayDateString);
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSlots = useCallback(async ({ preserveError = false } = {}) => {
    setLoading(true);
    if (!preserveError) {
      setError('');
    }
    try {
      const data = await fetchDoctorSlots({ doctorId, date });
      setDoctor(data.doctor);
      setSlots(data.slots || []);
      setSelectedTime((current) => {
        const stillFree = (data.slots || []).some((s) => s.time === current && s.available);
        return stillFree ? current : '';
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctor schedule'));
    } finally {
      setLoading(false);
    }
  }, [doctorId, date]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  function handleDateChange(event) {
    setDate(event.target.value);
    setSelectedTime('');
    setSuccess('');
    setError('');
  }

  async function handleConfirmBooking() {
    if (!selectedTime) {
      return;
    }

    setBooking(true);
    setError('');
    setSuccess('');

    try {
      await bookAppointment({ doctorId, date, time: selectedTime });
      setSuccess(`Appointment confirmed for ${date} at ${selectedTime}.`);
      setSelectedTime('');
      await loadSlots();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to book slot'));
      await loadSlots({ preserveError: true });
    } finally {
      setBooking(false);
    }
  }

  const freeCount = slots.filter((s) => s.available).length;

  return (
    <section className="page-section">
      <Link to="/doctors" className="back-link">
        <ArrowLeftIcon size={15} />
        <span>Back to doctors</span>
      </Link>

      <Alert
        variant="error"
        message={error}
        action={
          !loading ? (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => loadSlots()}>
              Retry
            </button>
          ) : null
        }
      />

      <Alert
        variant="success"
        message={success}
        action={
          <Link to="/appointments" className="btn btn-secondary btn-sm">
            My appointments
          </Link>
        }
      />

      {loading && !doctor ? (
        <LoadingState label="Loading doctor schedule" />
      ) : !doctor && error ? (
        <EmptyState
          title="Doctor schedule unavailable"
          description="Return to the doctors list to pick another specialist."
          action={
            <Link to="/doctors" className="btn btn-primary">
              Browse doctors
            </Link>
          }
        />
      ) : (
        <div className="detail-layout">
          <aside className="card doctor-summary-card">
            <div>
              {doctor?.specialty ? (
                <span className="doctor-specialty">{doctor.specialty}</span>
              ) : null}
              <h1 className="doctor-summary-name">{doctor?.name}</h1>
              {doctor ? (
                <p className="doctor-summary-exp tabular-nums">
                  {doctor.experienceYears} years experience
                </p>
              ) : null}
            </div>

            <div className="date-picker-group">
              <label htmlFor="appointment-date" className="field-label">
                Appointment date
              </label>
              <input
                id="appointment-date"
                type="date"
                className="date-input"
                value={date}
                onChange={handleDateChange}
              />
              <span className="field-hint tabular-nums">
                {freeCount} of {slots.length} slots open on {date}
              </span>
            </div>
          </aside>

          <div className="card">
            <div className="slot-panel-header">
              <h2 className="slot-panel-title tabular-nums">
                <span className="title-muted">Slots for</span> {date}
              </h2>
              <div className="slot-legend">
                <span className="legend-item">
                  <span className="legend-dot legend-dot-free" />
                  <span>Free</span>
                </span>
                <span className="legend-item">
                  <span className="legend-dot legend-dot-taken" />
                  <span>Taken</span>
                </span>
              </div>
            </div>

            {loading ? (
              <LoadingState label="Checking slot availability" />
            ) : slots.length === 0 ? (
              <EmptyState
                title="No slots configured"
                description="This doctor has no consultation hours listed for the selected date."
              />
            ) : (
              <>
                <div className="slots-grid" role="group" aria-label="Available time slots">
                  {slots.map((slot, index) => {
                    const isSelected = selectedTime === slot.time;
                    const isTaken = !slot.available;

                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={isTaken || booking}
                        aria-pressed={isSelected}
                        style={{ '--item-index': Math.min(index, 10) }}
                        className={`slot-card ${isTaken ? 'taken' : ''} ${
                          isSelected ? 'selected' : ''
                        }`}
                        onClick={() => {
                          setSelectedTime(slot.time);
                          setSuccess('');
                          setError('');
                        }}
                      >
                        <span className="slot-time">{slot.time}</span>
                        <span className="slot-status">
                          <span
                            className={`legend-dot ${
                              isTaken ? 'legend-dot-taken' : 'legend-dot-free'
                            }`}
                          />
                          <span>
                            {isTaken ? 'Taken' : isSelected ? 'Selected' : 'Free'}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="booking-bar">
                  <p className="booking-summary tabular-nums">
                    {selectedTime ? (
                      <>
                        Selected slot: <strong>{selectedTime}</strong> on <strong>{date}</strong>
                      </>
                    ) : freeCount === 0 ? (
                      'All slots are booked for this date. Choose another date.'
                    ) : (
                      'Select a free time slot above to book an appointment.'
                    )}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!selectedTime || booking}
                    onClick={handleConfirmBooking}
                  >
                    {booking ? 'Booking...' : 'Book appointment'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
