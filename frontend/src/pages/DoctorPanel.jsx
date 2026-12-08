import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, formatDateDDMMYYYY } from '../utils/api';

const NEXT_STATUS_MAP = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { role, token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;
    let active = true;
    async function loadQueue() {
      try {
        const res = await fetch(`${API_BASE_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (active) setAppointments(data.appointments || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadQueue();
    return () => {
      active = false;
    };
  }, [role, token]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleAdvanceStatus = async (apptId) => {
    setMessage('');
    const res = await fetch(`${API_BASE_URL}/appointments/${apptId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (res.ok) {
      setAppointments((prev) =>
        prev.map((a) => (a._id === data.appointment._id ? data.appointment : a))
      );
      setMessage(data.message);
    } else {
      setMessage(data.message || 'Unable to update status.');
    }
  };

  return (
    <div className="page-wrapper">
      <section className="page-header-band">
        <div className="container">
          <span className="band-eyebrow">CLINICAL WORKSPACE</span>
          <h1>Doctor Panel — Consultation Queue &amp; Status Updates</h1>
          <p>
            Advance patient appointments forward through booked → checked-in →
            in-consultation → completed.
          </p>
        </div>
      </section>

      <section className="container content-section">
        {message && <div className="alert-success">{message}</div>}

        {loading ? (
          <div className="loading-box">Loading consultation queue...</div>
        ) : appointments.length === 0 ? (
          <div className="empty-box">
            No appointments scheduled yet. Status update controls will appear
            here as patients book slots.
          </div>
        ) : (
          <div className="doctor-table-card">
            <table className="doctor-table">
              <thead>
                <tr>
                  <th>Appointment No</th>
                  <th>Patient</th>
                  <th>Date &amp; Slot</th>
                  <th>Visit</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => {
                  const nextStatus = NEXT_STATUS_MAP[appt.status];
                  return (
                    <tr key={appt._id}>
                      <td>
                        <strong>{appt.appointmentNo}</strong>
                      </td>
                      <td>{appt.patientId?.name || 'Patient'}</td>
                      <td>
                        {formatDateDDMMYYYY(appt.date)} · {appt.timeSlot}
                      </td>
                      <td className="text-capitalize">{appt.visitType}</td>
                      <td>
                        <span className="status-pill">{appt.status}</span>
                      </td>
                      <td>
                        {nextStatus ? (
                          <button
                            type="button"
                            className="btn-primary-sm"
                            onClick={() => handleAdvanceStatus(appt._id)}
                          >
                            Move to {nextStatus}
                          </button>
                        ) : (
                          <span className="muted-text">No further actions</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
