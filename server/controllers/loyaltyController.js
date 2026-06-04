const User = require('../models/User');

function getLoyaltyTier(points) {
  if (points >= 6000) return { tier: 'Platinum', nextTierName: null, nextTierPoints: null };
  if (points >= 3000) return { tier: 'Gold',     nextTierName: 'Platinum', nextTierPoints: 6000 };
  if (points >= 1000) return { tier: 'Silver',   nextTierName: 'Gold',     nextTierPoints: 3000 };
  return                     { tier: 'Bronze',   nextTierName: 'Silver',   nextTierPoints: 1000 };
}

exports.getMyLoyalty = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const points = user.loyaltyPoints || 0;
    const { tier, nextTierName, nextTierPoints } = getLoyaltyTier(points);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 10;
    const allHistory = (user.loyaltyHistory || []).slice().reverse();
    const history = allHistory.slice((page - 1) * limit, page * limit);

    res.json({
      success: true,
      points,
      tier,
      nextTierName,
      nextTierPoints,
      history,
      totalHistory: allHistory.length,
      page,
      pages: Math.ceil(allHistory.length / limit),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.redeemPoints = async (req, res) => {
  try {
    const { points } = req.body;
    if (!points || points < 200 || points > 500 || points % 100 !== 0) {
      return res.status(400).json({ success: false, message: 'Redeem between 200–500 points in multiples of 100.' });
    }
    const user = await User.findById(req.user._id);
    if ((user.loyaltyPoints || 0) < points) {
      return res.status(400).json({ success: false, message: 'Insufficient loyalty points.' });
    }
    const newBalance = user.loyaltyPoints - points;
    await User.findByIdAndUpdate(req.user._id, {
      loyaltyPoints: newBalance,
      $push: {
        loyaltyHistory: {
          date: new Date(),
          description: 'Points redeemed for discount',
          points: -points,
          balance: newBalance,
        },
      },
    });
    res.json({ success: true, pointsRedeemed: points, newBalance, discount: Math.floor(points / 2) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
