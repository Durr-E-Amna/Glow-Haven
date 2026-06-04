const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  slug:         { type: String, unique: true, lowercase: true },
  category:     { type: String, enum: ['face','skin','hair','nails','bridal','body'], required: true },
  shortDescription: { type: String, required: true },
  longDescription:  String,
  includes:     [String],
  duration:     { type: Number, required: true },
  price:        { type: Number, required: true },
  memberPrice:  Number,
  image:        String,
  badge:        String,
  isPopular:    { type: Boolean, default: false },
  isFeatured:   { type: Boolean, default: false },
  availableForHome: { type: Boolean, default: false },
  homeSurcharge:    { type: Number, default: 2000 },
  rating:       { type: Number, default: 4.8 },
  totalReviews: { type: Number, default: 0 },
  availability: [{
    day:          { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
    isEnabled:    { type: Boolean, default: true },
    start:        { type: String, default: '9:00 AM' },
    end:          { type: String, default: '7:00 PM' },
    slotDuration: { type: Number, default: 60 },
  }],
  isActive:     { type: Boolean, default: true },
}, { timestamps: true });

serviceSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
  next();
});

module.exports = mongoose.model('Service', serviceSchema);
