import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../utils/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;
    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Request failed');
        }

        const data = await res.json();
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    setActionMsg('');
    try {
      const res = await fetch(
        `${API_BASE_URL}/appointments/${target._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel appointment.');
      }

      // Update that appointment in state from the response without a full re-fetch
      setAppointments((prev) =>
        prev.map((item) =>
          item._id === data.appointment._id ? data.appointment : item
        )
      );
      setActionMsg(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <div className="page-wrapper">
      <section className="page-header-band">
        <div className="container">
          <span className="band-eyebrow">PATIENT SCHEDULE</span>
          <h1>My Appointments</h1>
          <p>
            Track upcoming consultations, filter by status or visit mode, and
            manage your bookings.
          </p>
        </div>
      </section>

      <section className="container content-section">
        <div className="filters-bar">
          <div className="filter-group">
            <label htmlFor="statusFilter">Filter by Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="visitTypeFilter">Filter by Visit Type</label>
            <select
              id="visitTypeFilter"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-summary">
            Showing <strong>{filteredAppointments.length}</strong> of{' '}
            <strong>{appointments.length}</strong> appointments
          </div>
        </div>

        {actionMsg && <div className="alert-success">{actionMsg}</div>}

        {loading ? (
          <div className="loading-box">Loading your appointments...</div>
        ) : error ? (
          <div className="alert-error">{error}</div>
        ) : filteredAppointments.length === 0 ? (
          <div className="empty-box">
            No appointments match your current filter selection.
          </div>
        ) : (
          <div className="appointments-grid">
            {filteredAppointments.map((appt) => (
              <AppointmentCard
                key={appt._id}
                appointmentNo={appt.appointmentNo}
                doctorName={appt.doctorId?.name || 'Specialist'}
                date={appt.date}
                timeSlot={appt.timeSlot}
                visitType={appt.visitType}
                status={appt.status}
                fee={appt.fee}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
