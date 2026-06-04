const User = require('../models/User');

exports.seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@glowhaven.com';
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      await User.create({
        firstName: 'GlowHaven',
        lastName: 'Admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@GlowHaven2026',
        role: 'admin',
        phone: '+92 300 0000000',
      });
      console.log(`✅ Admin seeded: ${adminEmail}`);
    }
  } catch (err) {
    console.error('Admin seed error:', err.message);
  }
};
