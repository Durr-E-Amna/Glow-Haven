// routes/payments.js
const express = require('express');
const r1 = express.Router();
const { createIntent, confirmPayment } = require('../controllers/paymentsController');
const { protect, customerOnly } = require('../middleware/auth');
r1.post('/create-intent', protect, customerOnly, createIntent);
r1.post('/confirm', protect, customerOnly, confirmPayment);
module.exports = r1;
