const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ success: false, message: 'Not authorized. Please log in.' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User not found.' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  return res.status(403).json({ success: false, message: 'Admin access required.' });
};

exports.staffOnly = (req, res, next) => {
  if (req.user?.role === 'staff') return next();
  return res.status(403).json({ success: false, message: 'Staff access required.' });
};

// Blocks admin and staff from performing customer-only actions
exports.customerOnly = (req, res, next) => {
  const role = req.user?.role;
  if (role === 'admin' || role === 'staff') {
    return res.status(403).json({
      success: false,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} accounts cannot perform customer actions.`,
    });
  }
  return next();
};

exports.generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
