const asyncHandler = require('../../shared/utils/asyncHandler');
const { validateDoctorSlotsParams } = require('./doctors.validation');
const { listDoctors, getDoctorSlots } = require('./doctors.service');

const getDoctors = asyncHandler(async (req, res) => {
  const result = await listDoctors(req.query.specialty);
  res.status(200).json(result);
});

const getSlots = asyncHandler(async (req, res) => {
  const params = validateDoctorSlotsParams({
    id: req.params.id,
    date: req.query.date
  });
  const result = await getDoctorSlots(params);
  res.status(200).json(result);
});

module.exports = {
  getDoctors,
  getSlots
};
