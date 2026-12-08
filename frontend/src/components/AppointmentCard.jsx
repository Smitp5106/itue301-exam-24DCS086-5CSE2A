import { formatDateDDMMYYYY } from '../utils/api';

const STATUS_COLOR_MAP = {
  booked: { bg: '#EBF0FF', text: '#3658D4', border: '#C7D5FF' },
  'checked-in': { bg: '#E6FAF7', text: '#0F8A7B', border: '#B2EFE6' },
  'in-consultation': { bg: '#FFF4E5', text: '#C76A00', border: '#FFD8A8' },
  completed: { bg: '#E8F8EE', text: '#1A7F45', border: '#B7EBC9' },
  cancelled: { bg: '#F1F3F5', text: '#5C6672', border: '#DCE1E7' },
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="appointment-doctor">{doctorName}</h3>
        </div>
        <div className="appointment-badges">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              borderColor: badgeStyle.border,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-details">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Visit Type</span>
          <span className="detail-value text-capitalize">{visitType}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Fee</span>
          <span className="detail-value fee-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="appointment-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
