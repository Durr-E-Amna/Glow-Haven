const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name:     String,
    image:    String,
    quantity: { type: Number, default: 1 },
    price:    Number,
  }],
  subtotal:       Number,
  shippingFee:    { type: Number, default: 200 },
  discountAmount: { type: Number, default: 0 },
  totalAmount:    { type: Number, required: true },
  shippingAddress: {
    firstName: String,
    lastName:  String,
    phone:     String,
    line1:     String,
    city:      String,
  },
  status:       { type: String, enum: ['pending','processing','shipped','delivered','cancelled'], default: 'pending' },
  paymentStatus:{ type: String, enum: ['unpaid','paid','refunded'], default: 'unpaid' },
  paymentIntentId: String,
  trackingNumber: String,
  deliveredAt:    Date,
  loyaltyPointsEarned: Number,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
