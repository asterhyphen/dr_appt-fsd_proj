const AppError = require('../../shared/errors/AppError');
const { isValidDateString, isValidObjectId } = require('../../shared/utils/validation');

function validateDoctorSlotsParams({ id, date }) {
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid doctor ID', 400);
  }
  if (!isValidDateString(date)) {
    throw new AppError('Valid date (YYYY-MM-DD) is required', 400);
  }

  return {
    doctorId: id.trim(),
    date: date.trim()
  };
}

module.exports = {
  validateDoctorSlotsParams
};
