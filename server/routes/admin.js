const express = require('express');
const router = express.Router();
const {
  getStats, getCustomers,
  getAnalytics,
  getCustomerProfile, updateCustomerMembership, addLoyaltyPoints,
  getAllMemberships, manageMembership,
  getAllReviews, approveReview, hideReview, deleteReview, replyToReview,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

const guard = [protect, adminOnly];

// Existing
router.get('/stats',     ...guard, getStats);
router.get('/customers', ...guard, getCustomers);

// Analytics
router.get('/analytics', ...guard, getAnalytics);

// Customer profile management
router.get('/customers/:id',             ...guard, getCustomerProfile);
router.put('/customers/:id/membership',  ...guard, updateCustomerMembership);
router.post('/customers/:id/loyalty',    ...guard, addLoyaltyPoints);

// Membership management
router.get('/memberships',          ...guard, getAllMemberships);
router.patch('/memberships/:userId', ...guard, manageMembership);

// Review moderation
router.get('/reviews',                ...guard, getAllReviews);
router.patch('/reviews/:id/approve',  ...guard, approveReview);
router.patch('/reviews/:id/hide',     ...guard, hideReview);
router.delete('/reviews/:id',         ...guard, deleteReview);
router.post('/reviews/:id/reply',     ...guard, replyToReview);

module.exports = router;
