const AppError = require('../../shared/errors/AppError');
const Appointment = require('../appointments/appointment.model');
const Doctor = require('./doctor.model');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatDoctor(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    specialty: doc.specialty,
    experienceYears: doc.experienceYears,
    slotTimes: doc.slotTimes
  };
}

async function listDoctors(specialty) {
  const filter = {};
  if (typeof specialty === 'string' && specialty.trim() && specialty.trim().toLowerCase() !== 'all') {
    filter.specialty = new RegExp(`^${escapeRegex(specialty.trim())}$`, 'i');
  }

  const [doctors, specialties] = await Promise.all([
    Doctor.find(filter).sort({ name: 1 }).lean(),
    Doctor.distinct('specialty')
  ]);

  return {
    doctors: doctors.map(formatDoctor),
    specialties: specialties.sort((a, b) => a.localeCompare(b))
  };
}

async function getDoctorSlots({ doctorId, date }) {
  const doctor = await Doctor.findById(doctorId).lean();
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  const booked = await Appointment.find({
    doctorId,
    date,
    status: 'booked'
  })
    .select('time')
    .lean();

  const takenTimes = new Set(booked.map((entry) => entry.time));
  const slots = doctor.slotTimes.map((time) => {
    const isTaken = takenTimes.has(time);
    return {
      time,
      status: isTaken ? 'taken' : 'free',
      available: !isTaken
    };
  });

  return {
    doctor: formatDoctor(doctor),
    date,
    slots
  };
}

module.exports = {
  listDoctors,
  getDoctorSlots
};
