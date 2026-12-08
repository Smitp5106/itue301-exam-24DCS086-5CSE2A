import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../utils/api';

const SERVICES = [
  {
    title: 'General Medicine',
    desc: 'Everyday checkups, preventive care, and support for your ongoing health.',
  },
  {
    title: 'Cardiology',
    desc: 'Heart health consultations, risk assessments, and follow-up care with specialists.',
  },
  {
    title: 'Pediatrics',
    desc: 'Thoughtful care for children, from routine visits to guidance as they grow.',
  },
  {
    title: 'Orthopedics',
    desc: 'Assessment and treatment planning for bones, joints, and everyday movement.',
  },
  {
    title: 'Dermatology',
    desc: 'Personalized consultations for skin, hair, and nail concerns.',
  },
  {
    title: 'Video Consultations',
    desc: 'Meet with a doctor remotely for convenient consultations and follow-ups.',
  },
];

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Registration failed.');
        }
        setSuccessMsg('Account created successfully. Please sign in.');
        setMode('login');
        setPassword('');
      } else {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Invalid credentials.');
        }
        login(data.user, data.token);
        if (data.user?.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/book');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <section className="hero-banner" id="top" aria-labelledby="hero-title">
        <img
          className="hero-photo"
          src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=2000&q=85"
          alt="Doctor discussing a care plan with a patient"
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="container hero-grid">
          <div className="hero-frame">
            <span className="hero-eyebrow">WELCOME TO MEDISLOT CARE</span>
            <h1 className="hero-title" id="hero-title">
              Care for your <strong>whole health</strong>, all in one place.
            </h1>
            <p className="hero-subtitle">
              Meet trusted doctors across specialties and find an appointment
              that fits your day.
            </p>
            <button
              type="button"
              className="btn-hero-cta"
              onClick={() =>
                token
                  ? navigate(role === 'doctor' ? '/doctor' : '/book')
                  : document.getElementById('patient-portal')?.scrollIntoView({
                      behavior: 'smooth',
                    })
              }
            >
              {token
                ? role === 'doctor'
                  ? 'OPEN DOCTOR PANEL'
                  : 'MAKE AN APPOINTMENT'
                : 'MAKE AN APPOINTMENT'}
            </button>
            <div className="hero-trust-row" aria-label="Clinic highlights">
              <span>Experienced specialists</span>
              <span>Care for every age</span>
            </div>
          </div>

          <div className="auth-card" id="patient-portal">
            <span className="auth-kicker">PATIENT PORTAL</span>
            <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="auth-intro">
              {mode === 'login'
                ? 'Sign in to book and manage your visits.'
                : 'Join us to find a time that works for you.'}
            </p>
            <div className="auth-tabs" role="group" aria-label="Account access">
              <button
                type="button"
                aria-pressed={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                aria-pressed={mode === 'register'}
                className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                }}
              >
                Create Account
              </button>
            </div>

            {error && <div className="alert-error" role="alert">{error}</div>}
            {successMsg && <div className="alert-success" role="status">{successMsg}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              {mode === 'register' && (
                <>
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">Phone (10 digits)</label>
                    <input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      pattern="\d{10}"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </div>

              <button
                type="submit"
                className="btn-primary-full"
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'SIGN IN TO PORTAL'
                    : 'CREATE PATIENT ACCOUNT'}
              </button>
            </form>
            <p className="auth-note">Your care, appointments, and details in one place.</p>
          </div>
        </div>
        <div className="hero-dots" aria-hidden="true">● <span>●</span></div>
      </section>

      <section className="services-section" id="services">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">We respect each and every patient</span>
            <h2>One clinic for all your care</h2>
            <p>Connect with the right doctor, from routine visits to specialist consultations.</p>
          </div>
          <div className="services-grid">
            {SERVICES.map((svc) => (
              <article key={svc.title} className="service-card">
                <div className="service-icon" aria-hidden="true">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v10M7 12h10" />
                  </svg>
                </div>
                <h3>{svc.title}</h3>
                <p>{svc.desc}</p>
                <a className="service-link" href="#patient-portal" onClick={(event) => {
                  if (!token) return;
                  event.preventDefault();
                  navigate('/book');
                }}>Learn more <span aria-hidden="true">→</span></a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="care-section" id="about">
        <div className="care-image-wrap">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1100&q=85"
            alt="Doctor ready to welcome a patient"
            loading="lazy"
          />
        </div>
        <div className="care-copy">
          <span className="section-eyebrow">Care centered around you</span>
          <h2>Your health journey, supported at every step</h2>
          <p>Our team brings primary and specialist care together. We make it easier to find a doctor, understand your options, and feel prepared for each visit.</p>
          <ul className="care-benefits">
            <li><span aria-hidden="true">✓</span><div><strong>Comfortable facilities</strong><small>We consider every detail of your visit.</small></div></li>
            <li><span aria-hidden="true">✓</span><div><strong>Comprehensive care</strong><small>One friendly team for your changing needs.</small></div></li>
            <li><span aria-hidden="true">✓</span><div><strong>Connected specialists</strong><small>Coordinated care for your changing needs.</small></div></li>
          </ul>
        </div>
      </section>

      <section className="insurance-section">
        <div className="container insurance-grid">
          <div className="insurance-copy">
            <span className="section-eyebrow">A healthier future starts with one visit</span>
            <h2>Clear care, with costs you can see</h2>
            <p>Compare the consultation fee before you book. Our team can also answer questions about payment options when you schedule your visit.</p>
            <button className="btn-section" type="button" onClick={() => token ? navigate('/book') : document.getElementById('patient-portal')?.scrollIntoView({ behavior: 'smooth' })}>LEARN MORE</button>
          </div>
          <div className="insurance-photo-grid" aria-label="Patients and doctors at MediSlot">
            <img src="https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=750&q=85" alt="Healthcare team working together" loading="lazy" />
            <img src="https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=650&q=80" alt="Doctor speaking with a patient" loading="lazy" />
            <span className="photo-dots" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="care-stats">
        <div className="care-stats-shade" />
        <div className="container care-stats-content">
          <p>Thoughtful care for <strong>your whole health</strong></p>
          <div className="stats-grid">
            {[[ '8', 'Daily time slots' ], [ '2', 'Visit types' ], [ '6', 'Care services' ], [ '1', 'Patient portal' ]].map(([value, label]) => (
              <div className="stat-item" key={label}><span>{value}</span><strong>{label}</strong></div>
            ))}
          </div>
        </div>
      </section>

      <section className="gallery-section" id="team">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Meet the people behind your care</span>
            <h2>Doctors who listen and care</h2>
          </div>
          <div className="gallery-grid">
            {[
              ['https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=650&q=80', 'A doctor at MediSlot'],
              ['https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=650&q=80', 'A specialist doctor'],
              ['https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=650&q=80', 'A healthcare team collaborating'],
              ['https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=650&q=80', 'A doctor talking with a patient'],
              ['https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=650&q=80', 'A medical consultation'],
              ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=650&q=80', 'A modern clinic environment'],
            ].map(([src, alt], index) => <img key={`${src}-${index}`} src={src} alt={alt} loading="lazy" />)}
          </div>
          <button type="button" className="btn-section gallery-cta" onClick={() => token ? navigate('/book') : document.getElementById('patient-portal')?.scrollIntoView({ behavior: 'smooth' })}>BOOK A VISIT</button>
        </div>
      </section>

      <section className="appointment-promo">
        <div className="container promo-inner">
          <div className="promo-photo">
            <img src="https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=950&q=85" alt="Our clinic team is ready to help" loading="lazy" />
            <span className="play-mark" aria-hidden="true">＋</span>
          </div>
          <div className="promo-copy">
            <span className="section-eyebrow">The right care starts here</span>
            <h2>Find a doctor and book your visit online</h2>
            <p>Choose an available doctor, specialty, visit type, and time slot in a few steps. Your appointment details will be ready in your patient portal.</p>
            <button type="button" className="text-link-button" onClick={() => token ? navigate('/book') : document.getElementById('patient-portal')?.scrollIntoView({ behavior: 'smooth' })}>REQUEST AN APPOINTMENT <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>

      <section className="contact-banner" id="contact">
        <div className="container contact-banner-inner">
          <span>MEET THE MEDISLOT CARE TEAM</span>
          <h2>Get started with <strong>MediSlot today!</strong></h2>
          <button type="button" onClick={() => token ? navigate('/book') : document.getElementById('patient-portal')?.scrollIntoView({ behavior: 'smooth' })}>CONTACT US</button>
        </div>
      </section>

      <section className="info-strip-section">
        <div className="container info-strip-grid">
          <div className="info-strip-card"><div className="strip-bar strip-coral">Urgent Care</div><div className="strip-body"><strong className="strip-highlight">+91 98765 43210</strong><p>Call our clinic and our care team will help direct your urgent health concern.</p></div></div>
          <div className="info-strip-card"><div className="strip-bar strip-teal">Doctors Timetable</div><div className="strip-body"><strong className="strip-highlight">09:00 AM – 06:00 PM</strong><p>Our team offers weekday and Saturday appointments for your convenience.</p></div></div>
          <div className="info-strip-card"><div className="strip-bar strip-indigo">Opening Hours</div><div className="strip-body"><div className="hours-row"><span>Monday – Friday</span><span>09:00 – 18:00</span></div><div className="hours-row"><span>Saturday</span><span>09:00 – 14:00</span></div><div className="hours-row"><span>Sunday</span><span>Closed</span></div></div></div>
        </div>
      </section>
    </div>
  );
}
