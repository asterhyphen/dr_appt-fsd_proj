import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../../shared/api/httpClient';
import { useAuth } from '../../shared/auth/AuthContext';
import { Alert } from '../../shared/ui/Feedback';
import { ClinicScheduleVisual } from '../../shared/ui/Icons';
import { loginPatient, registerPatient } from './auth.api';
import './AuthPage.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthPage({ initialMode = 'login' }) {
  const { isAuthenticated, setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/doctors" replace />;
  }

  const isRegister = mode === 'register';

  function switchMode(nextMode) {
    if (nextMode === mode) {
      return;
    }
    setMode(nextMode);
    setError('');
  }

  function validateForm() {
    if (isRegister && !name.trim()) {
      return 'Full name is required';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      return 'Enter a valid email address';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters';
    }
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const result = isRegister
        ? await registerPatient({
            name: name.trim(),
            email: email.trim(),
            password
          })
        : await loginPatient({
            email: email.trim(),
            password
          });

      setSession(result);
      const destination = location.state?.from?.pathname || '/doctors';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to authenticate'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-showcase">
        <div className="auth-showcase-top">
          <h1 className="auth-title">
            <span className="title-muted">Simple</span> doctor{' '}
            <span className="title-muted">appointment</span> scheduling
          </h1>
          <p className="auth-subtitle">
            Browse local clinic specialists, inspect open hours by date, and reserve a time slot without double booking.
          </p>
        </div>

        <div className="auth-visual-frame">
          <ClinicScheduleVisual />
        </div>

        <div className="auth-steps">
          <div className="auth-step-item">
            <span className="auth-step-index">01</span>
            <span className="auth-step-label">Browse specialists</span>
          </div>
          <div className="auth-step-item">
            <span className="auth-step-index">02</span>
            <span className="auth-step-label">Select open slot</span>
          </div>
          <div className="auth-step-item">
            <span className="auth-step-index">03</span>
            <span className="auth-step-label">Manage visits</span>
          </div>
        </div>
      </aside>

      <section className="card auth-card">
        <div className="auth-card-header">
          <div key={mode} className="auth-card-header-copy">
            <h2 className="auth-card-title">
              {isRegister ? 'Create patient account' : 'Patient sign in'}
            </h2>
            <p className="auth-card-subtitle">
              {isRegister
                ? 'Enter your name, email, and a password to register'
                : 'Sign in to view doctors and manage your visits'}
            </p>
          </div>
        </div>

        <div className="auth-tabs" data-mode={mode} role="tablist" aria-label="Authentication mode">
          <span className="auth-tab-thumb" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`auth-tab ${!isRegister ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`auth-tab ${isRegister ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Create account
          </button>
        </div>

        <Alert variant="error" message={error} />

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className={`name-field-collapse ${isRegister ? 'open' : ''}`} aria-hidden={!isRegister}>
            <div className="name-field-inner">
              <div className="field-group">
                <label htmlFor="auth-name" className="field-label">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  className="field-input"
                  placeholder="Asha Verma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isRegister}
                  tabIndex={isRegister ? 0 : -1}
                  required={isRegister}
                />
              </div>
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="auth-email" className="field-label">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              className="field-input"
              placeholder="patient@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field-group field-spacing">
            <label htmlFor="auth-password" className="field-label">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              className="field-input"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {isRegister ? <span className="field-hint">Use at least 6 characters</span> : null}
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            {submitting
              ? isRegister
                ? 'Creating account...'
                : 'Signing in...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>
      </section>
    </div>
  );
}
