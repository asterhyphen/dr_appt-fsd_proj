const AppError = require('../../shared/errors/AppError');
const asyncHandler = require('../../shared/utils/asyncHandler');
const { isValidDateString, isValidObjectId } = require('../../shared/utils/validation');
const Appointment = require('../appointments/appointment.model');
const Doctor = require('./doctor.model');

function formatDoctor(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    specialty: doc.specialty,
    experienceYears: doc.experienceYears,
    slotTimes: doc.slotTimes
  };
}

const getDoctors = asyncHandler(async (req, res) => {
  const { specialty } = req.query;
  const filter = {};

  if (typeof specialty === 'string' && specialty.trim() && specialty.trim().toLowerCase() !== 'all') {
    const escaped = specialty.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.specialty = new RegExp(`^${escaped}$`, 'i');
  }

  const [doctors, specialties] = await Promise.all([
    Doctor.find(filter).sort({ name: 1 }).lean(),
    Doctor.distinct('specialty')
  ]);

  res.status(200).json({
    doctors: doctors.map(formatDoctor),
    specialties: specialties.sort((a, b) => a.localeCompare(b))
  });
});

const getSlots = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  if (!isValidObjectId(id)) {
    throw new AppError('Invalid doctor ID', 400);
  }
  if (!isValidDateString(date)) {
    throw new AppError('Valid date (YYYY-MM-DD) is required', 400);
  }

  const doctor = await Doctor.findById(id).lean();
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  const booked = await Appointment.find({
    doctorId: id,
    date: date.trim(),
    status: 'booked'
  })
    .select('time')
    .lean();

  const takenTimes = new Set(booked.map((entry) => entry.time));
  const slots = doctor.slotTimes.map((time) => ({
    time,
    status: takenTimes.has(time) ? 'taken' : 'free',
    available: !takenTimes.has(time)
  }));

  res.status(200).json({
    doctor: formatDoctor(doctor),
    date: date.trim(),
    slots
  });
});

module.exports = {
  getDoctors,
  getSlots
};
