const { Router } = require('express');
const authenticate = require('../../shared/middleware/authMiddleware');
const { getDoctors, getSlots } = require('./doctors.controller');

const router = Router();

router.use(authenticate);

router.get('/', getDoctors);
router.get('/:id/slots', getSlots);

module.exports = router;
