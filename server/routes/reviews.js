const express = require('express');
const router = express.Router();
const { createReview, getServiceReviews, getProductReviews } = require('../controllers/reviewsController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createReview);
router.get('/service/:id', getServiceReviews);
router.get('/product/:id', getProductReviews);

module.exports = router;
