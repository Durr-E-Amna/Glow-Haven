const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName:  { type: String, required: true, trim: true },
  lastName:   { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:   { type: String, required: true, minlength: 6, select: false },
  phone:      { type: String },
  role:       { type: String, enum: ['customer', 'admin', 'staff'], default: 'customer' },
  staffId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  avatar:     { type: String },
  loyaltyPoints: { type: Number, default: 0 },
  loyaltyHistory: [{
    date:        { type: Date, default: Date.now },
    description: String,
    points:      Number,
    balance:     Number,
  }],
  membershipTier:   { type: String, enum: ['none','blush','glow','haven'], default: 'none' },
  membershipStatus: { type: String, enum: ['active','cancelled','expired'], default: 'expired' },
  membershipStartDate: Date,
  membershipExpiry: Date,
  wishlist:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  addresses: [{
    label:     String,
    line1:     String,
    city:      String,
    isDefault: Boolean,
  }],
  isActive:   { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
