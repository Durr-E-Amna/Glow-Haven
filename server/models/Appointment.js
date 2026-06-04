const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  customer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service:      { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  staff:        { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  appointmentDate: { type: Date, required: true },
  timeSlot:     { type: String, required: true },
  locationType: { type: String, enum: ['in_salon','home_visit'], default: 'in_salon' },
  address: {
    line1: String,
    city:  String,
  },
  basePrice:    Number,
  surcharge:    { type: Number, default: 0 },
  totalPrice:   { type: Number, required: true },
  status:       { type: String, enum: ['pending','confirmed','in_progress','completed','cancelled'], default: 'pending' },
  specialRequests: String,
  staffNote:    String,
  adminNote:    String,
  paymentStatus:   { type: String, enum: ['unpaid','paid','refunded'], default: 'unpaid' },
  paymentIntentId: String,
  reviewLeft:   { type: Boolean, default: false },
  loyaltyPointsEarned: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
