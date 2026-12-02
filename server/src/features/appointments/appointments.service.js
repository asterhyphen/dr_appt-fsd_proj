const AppError = require('../../shared/errors/AppError');
const Doctor = require('../doctors/doctor.model');
const Appointment = require('./appointment.model');

function formatAppointment(doc) {
  const hasPopulatedDoctor =
    doc.doctorId && typeof doc.doctorId === 'object' && typeof doc.doctorId.name === 'string';

  const doctor = hasPopulatedDoctor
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

async function bookAppointment({ userId, doctorId, date, time }) {
  const doctor = await Doctor.findById(doctorId).lean();
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  if (!doctor.slotTimes.includes(time)) {
    throw new AppError('Selected time slot is not offered by this doctor', 400);
  }

  try {
    const appointment = await Appointment.create({
      userId,
      doctorId,
      date,
      time,
      status: 'booked'
    });

    await appointment.populate('doctorId', 'name specialty experienceYears');
    return formatAppointment(appointment);
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError('Slot already booked', 409);
    }
    throw err;
  }
}

async function listUserAppointments(userId) {
  const appointments = await Appointment.find({ userId })
    .populate('doctorId', 'name specialty experienceYears')
    .sort({ date: -1, time: 1, createdAt: -1 })
    .lean();

  return appointments.map(formatAppointment);
}

async function cancelUserAppointment({ appointmentId, userId }) {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  if (appointment.userId.toString() !== userId) {
    throw new AppError('You are not authorized to cancel this appointment', 403);
  }

  if (appointment.status === 'cancelled') {
    throw new AppError('Appointment is already cancelled', 400);
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialty experienceYears');

  return formatAppointment(appointment);
}

module.exports = {
  bookAppointment,
  listUserAppointments,
  cancelUserAppointment
};
