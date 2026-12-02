const Doctor = require('./doctor.model');

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Rao',
    specialty: 'Cardiology',
    experienceYears: 14,
    slotTimes: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00']
  },
  {
    name: 'Dr. Vikram Mehta',
    specialty: 'Cardiology',
    experienceYears: 9,
    slotTimes: ['10:00', '11:00', '12:00', '13:00', '15:00', '16:00']
  },
  {
    name: 'Dr. Priya Nair',
    specialty: 'Dermatology',
    experienceYears: 11,
    slotTimes: ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']
  },
  {
    name: 'Dr. Arjun Deshmukh',
    specialty: 'General Medicine',
    experienceYears: 16,
    slotTimes: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00']
  },
  {
    name: 'Dr. Meera Krishnan',
    specialty: 'Pediatrics',
    experienceYears: 8,
    slotTimes: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00']
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialty: 'Orthopedics',
    experienceYears: 12,
    slotTimes: ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00']
  },
  {
    name: 'Dr. Kavita Sharma',
    specialty: 'Neurology',
    experienceYears: 15,
    slotTimes: ['10:00', '11:00', '12:00', '14:00', '15:00']
  }
];

async function seedDoctors() {
  const operations = SEED_DOCTORS.map((doctor) => ({
    updateOne: {
      filter: { name: doctor.name },
      update: { $set: doctor },
      upsert: true
    }
  }));

  await Doctor.bulkWrite(operations);
  return Doctor.find().sort({ name: 1 }).lean();
}

module.exports = {
  SEED_DOCTORS,
  seedDoctors
};
