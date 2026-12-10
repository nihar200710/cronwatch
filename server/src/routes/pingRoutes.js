const express = require('express');
const { pingLimiter } = require('../middleware/rateLimiter');
const { successPing, failPing } = require('../controllers/pingController');

const router = express.Router();

router.use(pingLimiter);
router.route('/:token/fail').get(failPing).post(failPing);
router.route('/:token').get(successPing).post(successPing);

module.exports = router;