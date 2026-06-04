const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const User = require('../models/User');

const TIME_SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM'];

exports.getAvailableSlots = async (req, res) => {
  try {
    const { date, staffId } = req.query;
    if (!date) return res.json({ success: true, slots: TIME_SLOTS });
    const startOfDay = new Date(date); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay   = new Date(date); endOfDay.setHours(23, 59, 59, 999);
    const filter = { appointmentDate: { $gte: startOfDay, $lte: endOfDay }, status: { $nin: ['cancelled'] } };
    if (staffId) filter.staff = staffId;
    const booked = await Appointment.find(filter).select('timeSlot');
    const bookedSlots = booked.map(a => a.timeSlot);
    const available = TIME_SLOTS.filter(s => !bookedSlots.includes(s));
    res.json({ success: true, slots: available });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createAppointment = async (req, res) => {
  try {
    const { serviceId, staffId, appointmentDate, timeSlot, locationType, address, specialRequests } = req.body;
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });
    const surcharge  = locationType === 'home_visit' ? (service.homeSurcharge || 0) : 0;
    const totalPrice = service.price + surcharge;
    const appointment = await Appointment.create({
      customer: req.user._id,
      service:  serviceId,
      staff:    staffId || undefined,
      appointmentDate, timeSlot, locationType, address,
      basePrice: service.price, surcharge, totalPrice,
      specialRequests,
      status: 'pending',
      paymentStatus: 'unpaid',
    });
    const populated = await appointment.populate(['service','staff']);
    res.status(201).json({ success: true, appointment: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ customer: req.user._id })
      .populate('service', 'name category price duration image')
      .populate('staff', 'firstName lastName role photo')
      .sort({ appointmentDate: -1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllAppointments = async (req, res) => {
  try {
    const { status, staffId } = req.query;
    const filter = {};
    if (status)  filter.status = status;
    if (staffId) filter.staff  = staffId;
    const appointments = await Appointment.find(filter)
      .populate('customer', 'firstName lastName email phone')
      .populate('service', 'name category price duration')
      .populate('staff', 'firstName lastName role')
      .sort({ createdAt: -1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status, staffId, adminNote } = req.body;
    const update = {};
    if (status)    update.status    = status;
    if (staffId)   update.staff     = staffId;
    if (adminNote !== undefined) update.adminNote = adminNote;
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('customer', 'firstName lastName email phone')
      .populate('service', 'name category price duration')
      .populate('staff', 'firstName lastName role');
    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, customer: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
