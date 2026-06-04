const Review = require('../models/Review');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const Product = require('../models/Product');
const User = require('../models/User');

exports.createReview = async (req, res) => {
  try {
    const { reviewType, serviceId, productId, rating, title, comment, appointmentId } = req.body;

    if (!reviewType || !rating) {
      return res.status(400).json({ success: false, message: 'reviewType and rating are required.' });
    }

    const dupFilter = { customer: req.user._id, reviewType };
    if (reviewType === 'service' && serviceId) dupFilter.service = serviceId;
    if (reviewType === 'product' && productId) dupFilter.product = productId;
    const existing = await Review.findOne(dupFilter);
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this item.' });
    }

    let staffId;
    if (appointmentId) {
      const appt = await Appointment.findById(appointmentId);
      if (appt) staffId = appt.staff;
    }

    const review = await Review.create({
      customer:      req.user._id,
      reviewType,
      service:       reviewType === 'service' ? serviceId : undefined,
      product:       reviewType === 'product' ? productId : undefined,
      staff:         staffId || undefined,
      appointmentId: appointmentId || undefined,
      rating,
      title,
      comment,
      isApproved:    false,
    });

    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, { reviewLeft: true });
    }

    // Award 50 loyalty points for leaving a review
    const user = await User.findById(req.user._id);
    const newBalance = (user.loyaltyPoints || 0) + 50;
    await User.findByIdAndUpdate(req.user._id, {
      loyaltyPoints: newBalance,
      $push: {
        loyaltyHistory: {
          date: new Date(),
          description: `50-point bonus for leaving a ${reviewType} review`,
          points: 50,
          balance: newBalance,
        },
      },
    });

    res.status(201).json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getServiceReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      service: req.params.id,
      isApproved: true,
      isHidden: false,
    })
      .populate('customer', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.id,
      isApproved: true,
      isHidden: false,
    })
      .populate('customer', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
