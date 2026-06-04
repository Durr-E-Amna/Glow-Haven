const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  slug:         { type: String, unique: true, lowercase: true },
  category:     { type: String, enum: ['shampoo','conditioner','serum','cream','body','hair_care','tools'], required: true },
  shortDescription: String,
  longDescription:  String,
  ingredients:  [String],
  howToUse:     String,
  benefits:     [String],
  image:        String,
  images:       [String],
  price:        { type: Number, required: true },
  memberPrice:  Number,
  stock:        { type: Number, default: 100 },
  badge:        String,
  isFeatured:   { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  rating:       { type: Number, default: 4.7 },
  totalReviews: { type: Number, default: 0 },
  isActive:     { type: Boolean, default: true },
}, { timestamps: true });

productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
