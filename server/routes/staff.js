const express = require('express');
const router = express.Router();
const { getStaff, createStaff, updateStaff, deleteStaff, updateStaffAvailability } = require('../controllers/staffController');
const {
  getMyAppointments, getMyProfile, updateMyAvailability,
  requestLeave, cancelLeaveRequest, getMyReviews,
} = require('../controllers/staffDashboardController');
const { protect, adminOnly, staffOnly } = require('../middleware/auth');

// Staff self-serve routes (must come before /:id routes)
router.get('/me/appointments', protect, staffOnly, getMyAppointments);
router.get('/me/profile',      protect, staffOnly, getMyProfile);
router.put('/me/availability', protect, staffOnly, updateMyAvailability);
router.post('/me/availability/leave',           protect, staffOnly, requestLeave);
router.delete('/me/availability/leave/:leaveId', protect, staffOnly, cancelLeaveRequest);
router.get('/me/reviews', protect, staffOnly, getMyReviews);

// Public / admin routes
router.get('/', getStaff);
router.post('/',    protect, adminOnly, createStaff);
router.put('/:id',  protect, adminOnly, updateStaff);
router.put('/:id/availability', protect, adminOnly, updateStaffAvailability);
router.delete('/:id', protect, adminOnly, deleteStaff);

module.exports = router;
