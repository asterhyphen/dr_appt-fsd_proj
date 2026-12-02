const AppError = require('../../shared/errors/AppError');
const { isNonEmptyString, isValidDateString, isValidObjectId } = require('../../shared/utils/validation');

function validateBookAppointmentInput(body = {}) {
  const { doctorId, date, time } = body;

  if (!isValidObjectId(doctorId)) {
    throw new AppError('Valid doctorId is required', 400);
  }
  if (!isValidDateString(date)) {
    throw new AppError('Valid date (YYYY-MM-DD) is required', 400);
  }
  if (!isNonEmptyString(time)) {
    throw new AppError('Time slot is required', 400);
  }

  return {
    doctorId: doctorId.trim(),
    date: date.trim(),
    time: time.trim()
  };
}

function validateAppointmentId(id) {
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid appointment ID', 400);
  }
  return id.trim();
}

module.exports = {
  validateBookAppointmentInput,
  validateAppointmentId
};
