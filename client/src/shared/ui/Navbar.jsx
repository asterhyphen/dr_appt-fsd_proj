import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BrandMark } from './Icons';
import './Navbar.css';

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <Link to={isAuthenticated ? '/doctors' : '/login'} className="navbar-brand">
            <span className="navbar-brand-mark">
              <BrandMark size={19} />
            </span>
            <span>DrAppt</span>
          </Link>

          {isAuthenticated ? (
            <nav className="navbar-links" aria-label="Main navigation">
              <NavLink
                to="/doctors"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              >
                Doctors
              </NavLink>
              <NavLink
                to="/appointments"
                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              >
                My appointments
              </NavLink>
            </nav>
          ) : null}
        </div>

        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              {user?.name ? <span className="navbar-user">{user.name}</span> : null}
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="navbar-link">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
