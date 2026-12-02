const asyncHandler = require('../../shared/utils/asyncHandler');
const {
  validateBookAppointmentInput,
  validateAppointmentId
} = require('./appointments.validation');
const {
  bookAppointment,
  listUserAppointments,
  cancelUserAppointment
} = require('./appointments.service');

const book = asyncHandler(async (req, res) => {
  const input = validateBookAppointmentInput(req.body);
  const appointment = await bookAppointment({
    userId: req.user.id,
    ...input
  });

  res.status(201).json({ appointment });
});

const listMine = asyncHandler(async (req, res) => {
  const appointments = await listUserAppointments(req.user.id);
  res.status(200).json({ appointments });
});

const cancel = asyncHandler(async (req, res) => {
  const appointmentId = validateAppointmentId(req.params.id);
  const appointment = await cancelUserAppointment({
    appointmentId,
    userId: req.user.id
  });

  res.status(200).json({ appointment });
});

module.exports = {
  book,
  listMine,
  cancel
};
