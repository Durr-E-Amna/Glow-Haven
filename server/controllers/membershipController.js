const User = require('../models/User');

const PLAN_PERKS = {
  blush: [
    '10% off all services',
    'Priority booking',
    'Monthly welcome gift',
    'Birthday bonus (100 pts)',
  ],
  glow: [
    '15% off all services',
    '5% off shop products',
    'Priority booking',
    'Monthly complimentary facial (30 min)',
    'Birthday bonus (200 pts)',
    'Free home visit upgrade once/month',
  ],
  haven: [
    '20% off all services',
    '10% off shop products',
    'VIP priority booking',
    'Monthly signature treatment (60 min)',
    'Birthday bonus (500 pts)',
    'Unlimited free home visits',
    'Dedicated concierge',
  ],
};

exports.getMyMembership = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      'membershipTier membershipStatus membershipStartDate membershipExpiry firstName lastName email'
    );
    const now = new Date();
    let computedStatus = user.membershipStatus;
    if (user.membershipTier === 'none') computedStatus = 'none';
    else if (user.membershipExpiry && user.membershipExpiry < now && user.membershipStatus !== 'cancelled') {
      computedStatus = 'expired';
    }

    res.json({
      success: true,
      membership: {
        tier: user.membershipTier,
        status: computedStatus,
        startDate: user.membershipStartDate,
        expiryDate: user.membershipExpiry,
        perks: user.membershipTier !== 'none' ? PLAN_PERKS[user.membershipTier] : [],
        plans: {
          blush: { price: 7999, perks: PLAN_PERKS.blush },
          glow:  { price: 13999, perks: PLAN_PERKS.glow },
          haven: { price: 17999, perks: PLAN_PERKS.haven },
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.subscribe = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!['blush','glow','haven'].includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid membership plan.' });
    }
    const now = new Date();
    const expiry = new Date(now);
    expiry.setMonth(expiry.getMonth() + 1);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        membershipTier: plan,
        membershipStatus: 'active',
        membershipStartDate: now,
        membershipExpiry: expiry,
      },
      { new: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.cancelMembership = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.membershipTier || user.membershipTier === 'none') {
      return res.status(400).json({ success: false, message: 'No active membership to cancel.' });
    }
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { membershipStatus: 'cancelled' },
      { new: true }
    );
    res.json({
      success: true,
      user: updated,
      message: `Membership cancelled. Benefits continue until ${updated.membershipExpiry?.toDateString() || 'expiry'}.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
