import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="top-utility-bar">
        <div className="container utility-inner">
          <div className="utility-left">
            <span>MediSlot Care Center, Sector 12</span>
            <span>+91 98765 43210</span>
            <span>Mon – Sat: 09:00 AM – 06:00 PM</span>
          </div>
          <div className="utility-right">
            {token && user ? (
              <span>
                Signed in as <strong>{user.name}</strong> ({role})
              </span>
            ) : (
              <span>Patient &amp; Doctor Appointment Portal</span>
            )}
          </div>
        </div>
      </div>

      <nav className="main-navbar">
        <div className="container nav-inner">
          <Link to="/" className="brand-logo">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4A6EE0"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              <path d="M8 12h2l1.5-3 2 5 1.5-2H17" />
            </svg>
            <span>MediSlot</span>
          </Link>

          <div className="nav-links" aria-label="Main navigation">
            <Link
              to="/#top"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              HOME
            </Link>
            <Link to="/#about" className="nav-link">ABOUT</Link>
            <Link to="/#services" className="nav-link">SERVICES</Link>
            <Link to="/#team" className="nav-link">OUR CLINIC</Link>
            <Link to="/#contact" className="nav-link">CONTACT</Link>
            {token && (
              <>
                <Link
                  to="/book"
                  className={`nav-link ${
                    location.pathname === '/book' ? 'active' : ''
                  }`}
                >
                  APPOINTMENTS
                </Link>
                <Link
                  to="/my-appointments"
                  className={`nav-link ${
                    location.pathname === '/my-appointments' ? 'active' : ''
                  }`}
                >
                  MY APPOINTMENTS
                </Link>
                {role === 'doctor' && (
                  <Link
                    to="/doctor"
                    className={`nav-link ${
                      location.pathname === '/doctor' ? 'active' : ''
                    }`}
                  >
                    DOCTOR PANEL
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="nav-actions">
            {token ? (
              <>
                <Link to="/book" className="btn-primary-sm">
                  BOOK NOW
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-teal-sm"
                >
                  LOGOUT
                </button>
              </>
            ) : (
              <Link to="/" className="btn-primary-sm">
                PATIENT PORTAL
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
