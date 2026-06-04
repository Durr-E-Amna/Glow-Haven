const express = require('express');
const router = express.Router();
const {
  createAppointment, getMyAppointments, getAllAppointments,
  updateStatus, cancelAppointment, getAvailableSlots,
} = require('../controllers/appointmentsController');
const { updateAppointmentStaffStatus } = require('../controllers/staffDashboardController');
const { protect, adminOnly, staffOnly, customerOnly } = require('../middleware/auth');

router.get('/slots', protect, getAvailableSlots);
router.post('/', protect, customerOnly, createAppointment);
router.get('/my', protect, getMyAppointments);
router.get('/all', protect, adminOnly, getAllAppointments);
router.patch('/:id/status', protect, adminOnly, updateStatus);
router.patch('/:id/cancel', protect, cancelAppointment);
router.patch('/:id/staff-status', protect, staffOnly, updateAppointmentStaffStatus);

module.exports = router;
