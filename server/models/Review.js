const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  customer:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewType:    { type: String, enum: ['service','product'], required: true },
  service:       { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  product:       { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  staff:         { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  rating:        { type: Number, min: 1, max: 5, required: true },
  title:         String,
  comment:       { type: String, maxlength: 1000 },
  isVerified:    { type: Boolean, default: true },
  isApproved:    { type: Boolean, default: false },
  isHidden:      { type: Boolean, default: false },
  adminReply:    String,
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
