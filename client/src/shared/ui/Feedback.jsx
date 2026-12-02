import { AlertIcon, CheckIcon } from './Icons';
import './ui.css';

export function Alert({ variant = 'error', message, action }) {
  if (!message) {
    return null;
  }

  const isError = variant === 'error';

  return (
    <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`} role={isError ? 'alert' : 'status'}>
      <div className="alert-body">
        <span className="alert-icon">
          {isError ? <AlertIcon size={16} /> : <CheckIcon size={16} />}
        </span>
        <span>{message}</span>
      </div>
      {action || null}
    </div>
  );
}

export function LoadingState({ label = 'Loading' }) {
  return (
    <div className="state-panel" role="status" aria-live="polite">
      <div className="spinner" />
      <p className="state-panel-title">{label}</p>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="state-panel">
      <p className="state-panel-title">{title}</p>
      {description ? <p className="state-panel-text">{description}</p> : null}
      {action ? <div className="state-panel-action">{action}</div> : null}
    </div>
  );
}

export function StatusBadge({ status }) {
  const isBooked = status === 'booked';
  return (
    <span className={`badge ${isBooked ? 'badge-booked' : 'badge-cancelled'}`}>
      <span className="badge-dot" />
      {isBooked ? 'Booked' : 'Cancelled'}
    </span>
  );
}
