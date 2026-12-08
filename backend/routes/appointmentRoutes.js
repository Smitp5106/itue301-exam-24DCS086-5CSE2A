const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');
const { STATUS_PROGRESSION, calculateFee } = require('../config/constants');

const router = express.Router();

// POST /api/v1/appointments (Patient only)
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist or is currently unavailable.',
        });
      }

      const parsedDate = new Date(date);
      const normalizedDate = new Date(
        Date.UTC(
          parsedDate.getUTCFullYear(),
          parsedDate.getUTCMonth(),
          parsedDate.getUTCDate()
        )
      );

      // Clash check: ignore cancelled appointments
      const existingAppointment = await Appointment.findOne({
        doctorId,
        date: normalizedDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (existingAppointment) {
        return res.status(409).json({
          success: false,
          message:
            'This time slot is already booked for the selected doctor on this date.',
        });
      }

      // Server-side fee calculation (ignores any fee sent by client)
      const computedFee = calculateFee(doctor.consultationFee, visitType);
      const randomDigits = Math.floor(100 + Math.random() * 900);
      const appointmentNo = `MS${Date.now()}${randomDigits}`;

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId,
        date: normalizedDate,
        timeSlot,
        visitType,
        fee: computedFee,
        status: 'booked',
      });

      const populated = await Appointment.findById(appointment._id).populate(
        'doctorId',
        'name specialization'
      );

      // Emit event asynchronously without blocking the 201 response
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: normalizedDate.toISOString().split('T')[0],
        timeSlot: appointment.timeSlot,
      });

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully.',
        appointment: populated,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/appointments/my (Patient only)
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/appointments (Doctor only - supports DoctorPanel)
router.get('/', authGuard, authorize('doctor'), async (_req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel (Owner only)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel appointment with status '${appointment.status}'. Only 'booked' appointments can be cancelled.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    const populated = await Appointment.findById(appointment._id).populate(
      'doctorId',
      'name specialization'
    );

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment: populated,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/status (Doctor only, forward-only progression)
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found.',
        });
      }

      const currentIndex = STATUS_PROGRESSION.indexOf(appointment.status);
      if (currentIndex === -1 || currentIndex === STATUS_PROGRESSION.length - 1) {
        return res.status(400).json({
          success: false,
          message: `Appointment with status '${appointment.status}' cannot be advanced further.`,
        });
      }

      const expectedNextStatus = STATUS_PROGRESSION[currentIndex + 1];
      const requestedStatus = req.body.status || expectedNextStatus;

      if (requestedStatus !== expectedNextStatus) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${appointment.status}' to '${requestedStatus}'. Expected next status: '${expectedNextStatus}'.`,
        });
      }

      appointment.status = expectedNextStatus;
      await appointment.save();

      const populated = await Appointment.findById(appointment._id)
        .populate('doctorId', 'name specialization')
        .populate('patientId', 'name email phone');

      return res.status(200).json({
        success: true,
        message: `Appointment status updated to '${appointment.status}'.`,
        appointment: populated,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
