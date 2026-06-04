const express = require('express');
const router = express.Router();
const { getMyMembership, subscribe, cancelMembership } = require('../controllers/membershipController');
const { protect, customerOnly } = require('../middleware/auth');

router.get('/my', protect, getMyMembership);
router.post('/subscribe', protect, customerOnly, subscribe);
router.post('/cancel', protect, cancelMembership);

module.exports = router;
