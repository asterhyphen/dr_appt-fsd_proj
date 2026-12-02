import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../shared/api/httpClient';
import { Alert, EmptyState, LoadingState } from '../../shared/ui/Feedback';
import { ArrowRightIcon, ClockIcon } from '../../shared/ui/Icons';
import { fetchDoctors } from './doctors.api';
import './DoctorsPage.css';

export function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctors = useCallback(async (specialty) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchDoctors(specialty);
      setDoctors(data.doctors || []);
      if (Array.isArray(data.specialties)) {
        setSpecialties(data.specialties);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctors'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors(selectedSpecialty);
  }, [loadDoctors, selectedSpecialty]);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <span className="eyebrow-dot" />
            <span>Medical directory</span>
          </div>
          <h1 className="page-title">
            <span className="title-muted">Find your</span> specialist
          </h1>
          <p className="page-subtitle">
            Filter doctors by specialty and open a schedule to pick an available slot
          </p>
        </div>
        {!loading && doctors.length > 0 ? (
          <span className="mono-meta">{doctors.length} specialists listed</span>
        ) : null}
      </div>

      {specialties.length > 0 ? (
        <div className="filter-bar" role="group" aria-label="Filter by specialty">
          <button
            type="button"
            className={`filter-chip ${selectedSpecialty === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedSpecialty('all')}
          >
            All specialties
          </button>
          {specialties.map((specialty) => (
            <button
              key={specialty}
              type="button"
              className={`filter-chip ${selectedSpecialty === specialty ? 'active' : ''}`}
              onClick={() => setSelectedSpecialty(specialty)}
            >
              {specialty}
            </button>
          ))}
        </div>
      ) : null}

      <Alert
        variant="error"
        message={error}
        action={
          !loading ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => loadDoctors(selectedSpecialty)}
            >
              Retry
            </button>
          ) : null
        }
      />

      {loading ? (
        <LoadingState label="Loading doctors" />
      ) : doctors.length === 0 ? (
        <EmptyState
          title="No doctors found"
          description={
            selectedSpecialty === 'all'
              ? 'No doctors are currently available in the clinic directory.'
              : `No doctors matched the ${selectedSpecialty} specialty.`
          }
          action={
            selectedSpecialty !== 'all' ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedSpecialty('all')}
              >
                Show all specialties
              </button>
            ) : null
          }
        />
      ) : (
        <div className="doctors-grid">
          {doctors.map((doctor, index) => {
            const firstSlot = doctor.slotTimes?.[0];
            const lastSlot = doctor.slotTimes?.[doctor.slotTimes.length - 1];
            const hoursSummary =
              firstSlot && lastSlot ? `${firstSlot} - ${lastSlot}` : 'Hours vary';
            const indexLabel = String(index + 1).padStart(2, '0');

            return (
              <article
                key={doctor.id}
                className="doctor-card"
                style={{ '--item-index': Math.min(index, 8) }}
              >
                <div>
                  <div className="doctor-card-top">
                    <span className="doctor-specialty">{doctor.specialty}</span>
                    <span className="doctor-index">{indexLabel}</span>
                  </div>
                  <h2 className="doctor-name">{doctor.name}</h2>
                  <p className="doctor-meta tabular-nums">
                    {doctor.experienceYears} years experience
                  </p>
                </div>

                <div className="doctor-footer">
                  <span className="doctor-hours tabular-nums">
                    <ClockIcon size={15} />
                    <span>{hoursSummary}</span>
                  </span>
                  <Link to={`/doctors/${doctor.id}`} className="btn btn-primary btn-sm">
                    <span>View slots</span>
                    <ArrowRightIcon size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
