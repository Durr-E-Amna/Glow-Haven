const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Order = require('../models/Order');
const Service = require('../models/Service');
const Product = require('../models/Product');
const Review = require('../models/Review');

// ─── Existing ────────────────────────────────────────────────────────────────

exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalAppointments, totalOrders, services, products] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Appointment.countDocuments(),
      Order.countDocuments(),
      Service.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true }),
    ]);
    const revenueResult = await Appointment.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const productRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const recentAppointments = await Appointment.find()
      .populate('customer', 'firstName lastName email')
      .populate('service', 'name category')
      .sort({ createdAt: -1 }).limit(10);
    const recentOrders = await Order.find()
      .populate('customer', 'firstName lastName email')
      .sort({ createdAt: -1 }).limit(10);
    res.json({
      success: true,
      stats: {
        totalCustomers: totalUsers,
        totalAppointments,
        totalOrders,
        totalServices: services,
        totalProducts: products,
        serviceRevenue: revenueResult[0]?.total || 0,
        productRevenue: productRevenue[0]?.total || 0,
        totalRevenue: (revenueResult[0]?.total || 0) + (productRevenue[0]?.total || 0),
      },
      recentAppointments,
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
    const withCounts = await Promise.all(customers.map(async (c) => {
      const [appointmentCount, orderCount] = await Promise.all([
        Appointment.countDocuments({ customer: c._id }),
        Order.countDocuments({ customer: c._id }),
      ]);
      return { ...c.toObject(), appointmentCount, orderCount };
    }));
    res.json({ success: true, customers: withCounts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Analytics ────────────────────────────────────────────────────────────────

exports.getAnalytics = async (req, res) => {
  try {
    const { range = '30d', from, to } = req.query;
    let startDate = new Date();
    let endDate = new Date();

    if (range === '7d')      startDate = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000);
    else if (range === '30d') startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    else if (range === '90d') startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    else if (range === 'custom' && from && to) {
      startDate = new Date(from);
      endDate   = new Date(to);
    }

    const [serviceRevByDate, productRevByDate, apptByCategory, topProducts,
           svcRevTotal, prodRevTotal, apptCount, orderCount, newCustomers, topSvc] =
      await Promise.all([
        Appointment.aggregate([
          { $match: { paymentStatus: 'paid', appointmentDate: { $gte: startDate, $lte: endDate } } },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$appointmentDate' } }, revenue: { $sum: '$totalPrice' } } },
          { $sort: { _id: 1 } },
        ]),
        Order.aggregate([
          { $match: { paymentStatus: 'paid', createdAt: { $gte: startDate, $lte: endDate } } },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' } } },
          { $sort: { _id: 1 } },
        ]),
        Appointment.aggregate([
          { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
          { $lookup: { from: 'services', localField: 'service', foreignField: '_id', as: 'svc' } },
          { $unwind: '$svc' },
          { $group: { _id: '$svc.category', count: { $sum: 1 } } },
          { $project: { category: '$_id', count: 1, _id: 0 } },
        ]),
        Order.aggregate([
          { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
          { $unwind: '$items' },
          { $group: { _id: '$items.name', orderCount: { $sum: '$items.quantity' } } },
          { $sort: { orderCount: -1 } },
          { $limit: 5 },
          { $project: { name: '$_id', orderCount: 1, _id: 0 } },
        ]),
        Appointment.aggregate([
          { $match: { paymentStatus: 'paid', appointmentDate: { $gte: startDate, $lte: endDate } } },
          { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]),
        Order.aggregate([
          { $match: { paymentStatus: 'paid', createdAt: { $gte: startDate, $lte: endDate } } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
        Appointment.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } }),
        Order.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } }),
        User.countDocuments({ role: 'customer', createdAt: { $gte: startDate, $lte: endDate } }),
        Appointment.aggregate([
          { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
          { $group: { _id: '$service', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 1 },
          { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'svc' } },
          { $unwind: { path: '$svc', preserveNullAndEmptyArrays: true } },
          { $project: { name: '$svc.name', count: 1, _id: 0 } },
        ]),
      ]);

    const dateMap = {};
    serviceRevByDate.forEach(({ _id, revenue }) => {
      dateMap[_id] = { date: _id, serviceRevenue: revenue, productRevenue: 0 };
    });
    productRevByDate.forEach(({ _id, revenue }) => {
      if (dateMap[_id]) dateMap[_id].productRevenue = revenue;
      else dateMap[_id] = { date: _id, serviceRevenue: 0, productRevenue: revenue };
    });
    const revenueByDate = Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      success: true,
      revenueByDate,
      appointmentsByCategory: apptByCategory,
      topProducts,
      summary: {
        totalRevenue:     (svcRevTotal[0]?.total || 0) + (prodRevTotal[0]?.total || 0),
        serviceRevenue:    svcRevTotal[0]?.total || 0,
        productRevenue:    prodRevTotal[0]?.total || 0,
        totalAppointments: apptCount,
        totalOrders:       orderCount,
        newCustomers,
        topService: topSvc[0]?.name || 'N/A',
        topProduct:  topProducts[0]?.name || 'N/A',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Customer Profile ─────────────────────────────────────────────────────────

exports.getCustomerProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    const [user, appointmentCount, orderCount, appointments, orders, reviews, svcSpend, ordSpend] =
      await Promise.all([
        User.findById(userId),
        Appointment.countDocuments({ customer: userId }),
        Order.countDocuments({ customer: userId }),
        Appointment.find({ customer: userId })
          .populate('service', 'name category price duration')
          .populate('staff', 'firstName lastName')
          .sort({ createdAt: -1 }).limit(10),
        Order.find({ customer: userId }).sort({ createdAt: -1 }).limit(10),
        Review.find({ customer: userId })
          .populate('service', 'name')
          .populate('product', 'name')
          .sort({ createdAt: -1 }),
        Appointment.aggregate([
          { $match: { customer: require('mongoose').Types.ObjectId.createFromHexString(userId), paymentStatus: 'paid' } },
          { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]),
        Order.aggregate([
          { $match: { customer: require('mongoose').Types.ObjectId.createFromHexString(userId), paymentStatus: 'paid' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
      ]);

    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });

    res.json({
      success: true,
      customer: {
        ...user.toObject(),
        appointmentCount,
        orderCount,
        totalSpent: (svcSpend[0]?.total || 0) + (ordSpend[0]?.total || 0),
        appointments,
        orders,
        reviews,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/customers/:id/membership
exports.updateCustomerMembership = async (req, res) => {
  try {
    const { action, plan, days } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });

    const update = {};
    if (action === 'activate') {
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + 1);
      update.membershipTier    = plan || user.membershipTier;
      update.membershipStatus  = 'active';
      update.membershipStartDate = new Date();
      update.membershipExpiry  = expiry;
    } else if (action === 'extend') {
      const base = user.membershipExpiry && user.membershipExpiry > new Date() ? user.membershipExpiry : new Date();
      const expiry = new Date(base);
      expiry.setDate(expiry.getDate() + (Number(days) || 30));
      update.membershipExpiry = expiry;
      update.membershipStatus = 'active';
    } else if (action === 'cancel') {
      update.membershipStatus = 'cancelled';
    } else if (action === 'change') {
      if (!plan) return res.status(400).json({ success: false, message: 'Plan required for change action.' });
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + 1);
      update.membershipTier   = plan;
      update.membershipStatus = 'active';
      update.membershipExpiry = expiry;
    }

    const updated = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/customers/:id/loyalty
exports.addLoyaltyPoints = async (req, res) => {
  try {
    const { points, reason } = req.body;
    if (!points) return res.status(400).json({ success: false, message: 'Points amount required.' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });
    const newBalance = (user.loyaltyPoints || 0) + Number(points);
    await User.findByIdAndUpdate(req.params.id, {
      loyaltyPoints: newBalance,
      $push: {
        loyaltyHistory: {
          date: new Date(),
          description: reason || 'Admin manual adjustment',
          points: Number(points),
          balance: newBalance,
        },
      },
    });
    res.json({ success: true, loyaltyPoints: newBalance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Memberships ──────────────────────────────────────────────────────────────

exports.getAllMemberships = async (req, res) => {
  try {
    const users = await User.find({ membershipTier: { $ne: 'none' } })
      .select('firstName lastName email membershipTier membershipStatus membershipStartDate membershipExpiry');
    const now = new Date();
    const memberships = users.map((u) => {
      const daysLeft = u.membershipExpiry
        ? Math.ceil((u.membershipExpiry - now) / (1000 * 60 * 60 * 24))
        : -1;
      let status = u.membershipStatus;
      if (status !== 'cancelled') {
        if (!u.membershipExpiry || u.membershipExpiry < now) status = 'expired';
        else if (daysLeft <= 7) status = 'expiring_soon';
        else status = 'active';
      }
      return {
        user: { _id: u._id, name: `${u.firstName} ${u.lastName}`, email: u.email },
        plan: u.membershipTier,
        startDate: u.membershipStartDate,
        expiryDate: u.membershipExpiry,
        daysLeft,
        status,
        autoRenew: u.membershipStatus === 'active',
      };
    });
    res.json({ success: true, memberships });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/admin/memberships/:userId
exports.manageMembership = async (req, res) => {
  try {
    const { action, plan, days } = req.body;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const update = {};
    if (action === 'extend') {
      const base = user.membershipExpiry && user.membershipExpiry > new Date() ? user.membershipExpiry : new Date();
      const exp = new Date(base);
      exp.setDate(exp.getDate() + (Number(days) || 30));
      update.membershipExpiry = exp;
      update.membershipStatus = 'active';
    } else if (action === 'cancel') {
      update.membershipStatus = 'cancelled';
    } else if (action === 'change') {
      if (!plan) return res.status(400).json({ success: false, message: 'Plan required.' });
      const exp = new Date();
      exp.setMonth(exp.getMonth() + 1);
      update.membershipTier   = plan;
      update.membershipStatus = 'active';
      update.membershipExpiry = exp;
    }

    const updated = await User.findByIdAndUpdate(req.params.userId, update, { new: true });
    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Reviews ──────────────────────────────────────────────────────────────────

exports.getAllReviews = async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status === 'pending')  { filter.isApproved = false; filter.isHidden = false; }
    else if (status === 'approved') { filter.isApproved = true; filter.isHidden = false; }
    else if (status === 'hidden')   { filter.isHidden = true; }

    const skip = (Number(page) - 1) * Number(limit);
    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('customer', 'firstName lastName email')
        .populate('service', 'name category')
        .populate('product', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Review.countDocuments(filter),
    ]);

    const [totalCount, avgService, avgProduct, pendingCount] = await Promise.all([
      Review.countDocuments(),
      Review.aggregate([{ $match: { reviewType: 'service', isApproved: true } }, { $group: { _id: null, avg: { $avg: '$rating' } } }]),
      Review.aggregate([{ $match: { reviewType: 'product', isApproved: true } }, { $group: { _id: null, avg: { $avg: '$rating' } } }]),
      Review.countDocuments({ isApproved: false, isHidden: false }),
    ]);

    res.json({
      success: true,
      reviews,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      stats: {
        total: totalCount,
        avgServiceRating: avgService[0]?.avg?.toFixed(1) || '0.0',
        avgProductRating: avgProduct[0]?.avg?.toFixed(1) || '0.0',
        pending: pendingCount,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { isApproved: true, isHidden: false }, { new: true });
    res.json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.hideReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { isHidden: true }, { new: true });
    res.json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.replyToReview = async (req, res) => {
  try {
    const { reply } = req.body;
    if (!reply) return res.status(400).json({ success: false, message: 'Reply text required.' });
    const review = await Review.findByIdAndUpdate(req.params.id, { adminReply: reply }, { new: true });
    res.json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
