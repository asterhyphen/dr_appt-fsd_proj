const { Router } = require('express');
const authenticate = require('../../shared/middleware/authMiddleware');
const { book, listMine, cancel } = require('./appointments.controller');

const router = Router();

router.use(authenticate);

router.post('/', book);
router.get('/me', listMine);
router.patch('/:id/cancel', cancel);

module.exports = router;
