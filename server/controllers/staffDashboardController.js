const Appointment = require('../models/Appointment');
const Staff = require('../models/Staff');
const Review = require('../models/Review');

// GET /api/staff/me/appointments?date=today|week|all
exports.getMyAppointments = async (req, res) => {
  try {
    const staffId = req.user.staffId;
    if (!staffId) return res.status(400).json({ success: false, message: 'Staff profile not linked to this account.' });

    const { date } = req.query;
    const filter = { staff: staffId };

    if (date === 'today') {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const end   = new Date(); end.setHours(23, 59, 59, 999);
      filter.appointmentDate = { $gte: start, $lte: end };
    } else if (date === 'week') {
      const now = new Date();
      const day = now.getDay();
      const start = new Date(now); start.setDate(now.getDate() - day); start.setHours(0, 0, 0, 0);
      const end   = new Date(start); end.setDate(start.getDate() + 6); end.setHours(23, 59, 59, 999);
      filter.appointmentDate = { $gte: start, $lte: end };
    }

    const appointments = await Appointment.find(filter)
      .populate('customer', 'firstName lastName phone')
      .populate('service', 'name category duration price image')
      .sort({ appointmentDate: 1, timeSlot: 1 });

    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/staff/me/profile
exports.getMyProfile = async (req, res) => {
  try {
    const staff = await Staff.findById(req.user.staffId);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff profile not found.' });
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/staff/me/availability
exports.updateMyAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    const staff = await Staff.findByIdAndUpdate(
      req.user.staffId,
      { availability },
      { new: true }
    );
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/staff/me/availability/leave
exports.requestLeave = async (req, res) => {
  try {
    const { date, reason } = req.body;
    if (!date) return res.status(400).json({ success: false, message: 'Date is required.' });
    const leaveDate = new Date(date);
    if (leaveDate < new Date()) return res.status(400).json({ success: false, message: 'Cannot request leave for a past date.' });

    const staff = await Staff.findByIdAndUpdate(
      req.user.staffId,
      { $push: { leaveRequests: { date: leaveDate, reason } } },
      { new: true }
    );
    res.json({ success: true, leaveRequests: staff.leaveRequests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/staff/me/availability/leave/:leaveId
exports.cancelLeaveRequest = async (req, res) => {
  try {
    const staff = await Staff.findById(req.user.staffId);
    const request = staff.leaveRequests.id(req.params.leaveId);
    if (!request) return res.status(404).json({ success: false, message: 'Leave request not found.' });
    if (request.status !== 'pending') return res.status(400).json({ success: false, message: 'Only pending requests can be cancelled.' });
    request.deleteOne();
    await staff.save();
    res.json({ success: true, leaveRequests: staff.leaveRequests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/staff/me/reviews
exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ staff: req.user.staffId, isApproved: true, isHidden: false })
      .populate('customer', 'firstName lastName')
      .populate('service', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/appointments/:id/staff-status
exports.updateAppointmentStaffStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const staffId = req.user.staffId;

    const appointment = await Appointment.findOne({ _id: req.params.id, staff: staffId });
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found or not assigned to you.' });
    }

    const update = {};
    if (status) update.status = status;
    if (note !== undefined) update.staffNote = note;

    const updated = await Appointment.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('customer', 'firstName lastName phone')
      .populate('service', 'name category duration');

    res.json({ success: true, appointment: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
