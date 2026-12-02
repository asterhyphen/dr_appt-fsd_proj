const AppError = require('../../shared/errors/AppError');
const asyncHandler = require('../../shared/utils/asyncHandler');
const { isNonEmptyString, isValidDateString, isValidObjectId } = require('../../shared/utils/validation');
const Doctor = require('../doctors/doctor.model');
const Appointment = require('./appointment.model');

function formatAppointment(doc) {
  const hasDoctor = doc.doctorId && typeof doc.doctorId === 'object' && typeof doc.doctorId.name === 'string';
  const doctor = hasDoctor
    ? {
        id: doc.doctorId._id.toString(),
        name: doc.doctorId.name,
        specialty: doc.doctorId.specialty,
        experienceYears: doc.doctorId.experienceYears
      }
    : undefined;

  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    doctorId: doctor ? doctor.id : doc.doctorId.toString(),
    doctor,
    date: doc.date,
    time: doc.time,
    status: doc.status,
    createdAt: doc.createdAt
  };
}

const book = asyncHandler(async (req, res) => {
  const { doctorId, date, time } = req.body || {};

  if (!isValidObjectId(doctorId)) {
    throw new AppError('Valid doctorId is required', 400);
  }
  if (!isValidDateString(date)) {
    throw new AppError('Valid date (YYYY-MM-DD) is required', 400);
  }
  if (!isNonEmptyString(time)) {
    throw new AppError('Time slot is required', 400);
  }

  const doctor = await Doctor.findById(doctorId.trim()).lean();
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  const trimmedTime = time.trim();
  if (!doctor.slotTimes.includes(trimmedTime)) {
    throw new AppError('Selected time slot is not offered by this doctor', 400);
  }

  try {
    const appointment = await Appointment.create({
      userId: req.user.id,
      doctorId: doctorId.trim(),
      date: date.trim(),
      time: trimmedTime,
      status: 'booked'
    });

    await appointment.populate('doctorId', 'name specialty experienceYears');
    res.status(201).json({ appointment: formatAppointment(appointment) });
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError('Slot already booked', 409);
    }
    throw err;
  }
});

const listMine = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ userId: req.user.id })
    .populate('doctorId', 'name specialty experienceYears')
    .sort({ date: -1, time: 1, createdAt: -1 })
    .lean();

  res.status(200).json({ appointments: appointments.map(formatAppointment) });
});

const cancel = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid appointment ID', 400);
  }

  const appointment = await Appointment.findById(id.trim());
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  if (appointment.userId.toString() !== req.user.id) {
    throw new AppError('You are not authorized to cancel this appointment', 403);
  }

  if (appointment.status === 'cancelled') {
    throw new AppError('Appointment is already cancelled', 400);
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialty experienceYears');

  res.status(200).json({ appointment: formatAppointment(appointment) });
});

module.exports = {
  book,
  listMine,
  cancel
};
