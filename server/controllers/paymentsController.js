const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Appointment = require('../models/Appointment');
const Order = require('../models/Order');
const User = require('../models/User');

const pkrToUsdCents = (pkr) => Math.max(100, Math.round(pkr / 100));

const MEMBERSHIP_PRICES = { blush: 7999, glow: 13999, haven: 17999 };

exports.createIntent = async (req, res) => {
  try {
    const { type, id } = req.body; // type: 'appointment' | 'order' | 'membership'
    let amount, description, refId;
    if (type === 'appointment') {
      const appt = await Appointment.findById(id).populate('service');
      if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found.' });
      amount = appt.totalPrice;
      description = `GlowHaven - ${appt.service.name}`;
      refId = appt._id.toString();
    } else if (type === 'membership') {
      const planPrice = MEMBERSHIP_PRICES[id];
      if (!planPrice) return res.status(400).json({ success: false, message: 'Invalid membership plan.' });
      amount = planPrice;
      description = `GlowHaven ${id.charAt(0).toUpperCase() + id.slice(1)} Membership`;
      refId = id;
    } else {
      const order = await Order.findById(id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
      amount = order.totalAmount;
      description = `GlowHaven Shop Order`;
      refId = order._id.toString();
    }
    const amountCents = pkrToUsdCents(amount);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      metadata: { type, refId, pkrAmount: amount.toString() },
      description,
    });
    res.json({ success: true, clientSecret: paymentIntent.client_secret, amountPkr: amount, amountUsd: (amountCents/100).toFixed(2) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId, type, id } = req.body;
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (pi.status !== 'succeeded') return res.status(400).json({ success: false, message: 'Payment not completed.' });
    if (type === 'appointment') {
      const appt = await Appointment.findByIdAndUpdate(id, { status: 'confirmed', paymentStatus: 'paid', paymentIntentId }, { new: true }).populate('service');
      const pts = Math.floor(appt.totalPrice / 100);
      await User.findByIdAndUpdate(req.user._id, { $inc: { loyaltyPoints: pts } });
      return res.json({ success: true, appointment: appt, pointsEarned: pts });
    } else if (type === 'membership') {
      const planKey = id;
      const now = new Date();
      const expiry = new Date(now);
      expiry.setMonth(expiry.getMonth() + 1);
      await User.findByIdAndUpdate(req.user._id, {
        membershipTier: planKey,
        membershipStatus: 'active',
        membershipStartDate: now,
        membershipExpiry: expiry,
      });
      return res.json({ success: true, plan: planKey, pointsEarned: 0 });
    } else {
      const order = await Order.findByIdAndUpdate(id, { status: 'processing', paymentStatus: 'paid', paymentIntentId }, { new: true });
      const pts = Math.floor(order.totalAmount / 100);
      await User.findByIdAndUpdate(req.user._id, { $inc: { loyaltyPoints: pts } });
      return res.json({ success: true, order, pointsEarned: pts });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
