const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true
    },
    specialty: {
      type: String,
      required: [true, 'Specialty is required'],
      trim: true
    },
    experienceYears: {
      type: Number,
      required: [true, 'Experience years is required'],
      min: 0
    },
    slotTimes: {
      type: [String],
      required: true,
      default: ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

const Doctor = mongoose.model('Doctor', doctorSchema);

module.exports = Doctor;
