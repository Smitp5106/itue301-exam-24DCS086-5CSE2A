import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ALLOWED_TIME_SLOTS,
  API_BASE_URL,
  computePayableFee,
} from '../utils/api';

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    let active = true;
    async function fetchDoctors() {
      try {
        const res = await fetch(`${API_BASE_URL}/doctors`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load doctors.');
        }
        if (active) {
          const list = data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render from selected doctor and visitType (not separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? computePayableFee(selectedDoctor.consultationFee, visitType)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedInfo(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to book appointment.');
      }

      setBookedInfo(data.appointment);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <section className="page-header-band">
        <div className="container">
          <span className="band-eyebrow">INSTANT SLOT RESERVATION</span>
          <h1>Book an Appointment</h1>
          <p>
            Select a specialist, choose your preferred slot, and confirm your
            in-person or video consultation.
          </p>
        </div>
      </section>

      <section className="container content-section">
        <div className="booking-layout">
          <div className="booking-card">
            <h2 className="card-heading">Appointment Details</h2>

            {loadingDoctors ? (
              <div className="loading-box">Loading available specialists...</div>
            ) : (
              <form onSubmit={handleSubmit} className="booking-form">
                {error && <div className="alert-error">{error}</div>}

                {bookedInfo && (
                  <div className="alert-success">
                    <strong>Appointment Confirmed!</strong> Reference Number:{' '}
                    <code>{bookedInfo.appointmentNo}</code> (Fee: ₹
                    {bookedInfo.fee})
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="doctor">Select Doctor</label>
                  <select
                    id="doctor"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    required
                  >
                    {doctors.map((doc) => (
                      <option
                        key={doc._id}
                        value={doc._id}
                        disabled={!doc.isAvailable}
                      >
                        {doc.name} — {doc.specialization} (₹
                        {doc.consultationFee})
                        {!doc.isAvailable ? ' [Unavailable]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="date">Appointment Date</label>
                    <input
                      id="date"
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="timeSlot">Time Slot</label>
                    <select
                      id="timeSlot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      required
                    >
                      {ALLOWED_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="visitType">Visit Type</label>
                  <select
                    id="visitType"
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                    required
                  >
                    <option value="in-person">
                      In-Person Clinic Visit (100% Fee)
                    </option>
                    <option value="video">
                      Video Consultation (20% Discount)
                    </option>
                  </select>
                </div>

                <div className="payable-fee-banner">
                  <span>Payable fee:</span>
                  <strong>₹{payableFee}</strong>
                </div>

                <button
                  type="submit"
                  className="btn-primary-full"
                  disabled={submitting || !doctorId}
                >
                  {submitting ? 'Booking...' : 'CONFIRM APPOINTMENT'}
                </button>
              </form>
            )}
          </div>

          <aside className="booking-sidebar">
            <div className="sidebar-card">
              <div className="strip-bar strip-teal">Fee Policy</div>
              <div className="sidebar-body">
                <p>
                  <strong>In-Person Visit:</strong> Standard specialist
                  consultation fee applies.
                </p>
                <p>
                  <strong>Video Consultation:</strong> 20% discount applied
                  automatically to the doctor&apos;s consultation fee.
                </p>
              </div>
            </div>
            <div className="sidebar-card">
              <div className="strip-bar strip-indigo">Booking Rules</div>
              <div className="sidebar-body">
                <p>
                  Slots are reserved exclusively per doctor, date, and time.
                  Double-booked slots are prevented automatically.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
