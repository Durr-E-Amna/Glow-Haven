const express = require('express');
const router = express.Router();
const { getMyLoyalty, redeemPoints } = require('../controllers/loyaltyController');
const { protect } = require('../middleware/auth');

router.get('/my', protect, getMyLoyalty);
router.post('/redeem', protect, redeemPoints);

module.exports = router;
