const Service = require('../models/Service');

const SERVICES_SEED = [
  // FACE CARE
  { name: 'Brightening Facial', category: 'face', shortDescription: 'Illuminate your skin with our signature brightening treatment.', includes: ['Deep Cleanse','Exfoliation','Vitamin C Serum','Hydrating Mask','SPF Finish'], duration: 60, price: 3500, memberPrice: 2975, badge: 'Most Popular', isPopular: true, isFeatured: true, availableForHome: true, homeSurcharge: 1500, rating: 4.9, totalReviews: 124 },
  { name: 'Anti-Aging Facial', category: 'face', shortDescription: 'Turn back time with our luxurious anti-aging ritual.', includes: ['Collagen Boost','Peptide Infusion','Firming Massage','Under-Eye Treatment','LED Therapy'], duration: 75, price: 5500, memberPrice: 4675, badge: 'Premium', isPopular: true, isFeatured: true, availableForHome: false, rating: 4.9, totalReviews: 89 },
  { name: 'Acne Treatment Facial', category: 'face', shortDescription: 'Clear, calm and balance breakout-prone skin.', includes: ['Purifying Cleanse','Extraction','Salicylic Peel','Calming Mask','Oil Control'], duration: 60, price: 3000, memberPrice: 2550, availableForHome: false, rating: 4.7, totalReviews: 67 },
  { name: 'Express Glow Facial', category: 'face', shortDescription: 'A quick radiance boost for busy beauties.', includes: ['Mini Cleanse','Glow Mask','Moisturiser','SPF'], duration: 30, price: 1800, memberPrice: 1530, badge: 'Quick Glow', availableForHome: true, homeSurcharge: 1000, rating: 4.8, totalReviews: 156 },
  // SKIN CARE
  { name: 'Threading & Eyebrow Design', category: 'skin', shortDescription: 'Perfectly shaped brows that frame your face beautifully.', includes: ['Eyebrow Threading','Upper Lip','Chin','Brow Mapping'], duration: 30, price: 800, memberPrice: 680, badge: 'Essential', isPopular: true, isFeatured: true, availableForHome: true, homeSurcharge: 500, rating: 4.9, totalReviews: 312 },
  { name: 'Full Face Threading', category: 'skin', shortDescription: 'Complete facial hair removal for silky smooth skin.', includes: ['Eyebrows','Upper Lip','Chin','Forehead','Cheeks','Neck'], duration: 45, price: 1500, memberPrice: 1275, availableForHome: true, homeSurcharge: 800, rating: 4.8, totalReviews: 198 },
  { name: 'Chemical Peel', category: 'skin', shortDescription: 'Resurface and renew with our professional grade peels.', includes: ['Skin Analysis','Gentle Peel','Neutraliser','Soothing Mask','Post-Peel Care'], duration: 45, price: 4500, memberPrice: 3825, badge: 'Advanced', availableForHome: false, rating: 4.7, totalReviews: 45 },
  { name: 'Blackhead Removal', category: 'skin', shortDescription: 'Deep pore cleansing and extraction for clearer skin.', includes: ['Steam','Extraction','Pore Tightening','Calming Serum'], duration: 45, price: 2000, memberPrice: 1700, availableForHome: false, rating: 4.6, totalReviews: 87 },
  // HAIR
  { name: 'Haircut & Styling', category: 'hair', shortDescription: 'Expert cuts tailored to your face shape and lifestyle.', includes: ['Consultation','Shampoo','Cut','Blow Dry','Style'], duration: 60, price: 2500, memberPrice: 2125, isPopular: true, isFeatured: true, availableForHome: false, rating: 4.9, totalReviews: 234 },
  { name: 'Hair Color & Highlights', category: 'hair', shortDescription: 'Salon-grade color that shines with dimension.', includes: ['Consultation','Color Application','Processing','Toning','Blow Dry'], duration: 120, price: 6000, memberPrice: 5100, badge: 'Glam', availableForHome: false, rating: 4.8, totalReviews: 167 },
  { name: 'Keratin Treatment', category: 'hair', shortDescription: 'Tame frizz and achieve silky smooth hair for months.', includes: ['Clarifying Shampoo','Keratin Application','Sealing','Blow Out'], duration: 180, price: 8500, memberPrice: 7225, badge: 'Bestseller', isPopular: true, availableForHome: false, rating: 4.9, totalReviews: 89 },
  { name: 'Hair Spa & Massage', category: 'hair', shortDescription: 'Deep conditioning ritual for lustrous, healthy hair.', includes: ['Oil Massage','Steam Treatment','Hair Mask','Scalp Treatment','Blow Dry'], duration: 75, price: 3000, memberPrice: 2550, isFeatured: true, availableForHome: true, homeSurcharge: 1000, rating: 4.8, totalReviews: 145 },
  // NAILS
  { name: 'Classic Manicure', category: 'nails', shortDescription: 'Perfectly groomed hands with lasting nail polish.', includes: ['Soak','Nail Shaping','Cuticle Care','Hand Massage','Polish'], duration: 45, price: 1500, memberPrice: 1275, isPopular: true, isFeatured: true, availableForHome: true, homeSurcharge: 800, rating: 4.8, totalReviews: 289 },
  { name: 'Gel Manicure', category: 'nails', shortDescription: 'Chip-free shine that lasts up to 3 weeks.', includes: ['Prep','Gel Base','Color Gel','Top Coat','LED Cure'], duration: 60, price: 2200, memberPrice: 1870, badge: 'Long Lasting', availableForHome: false, rating: 4.9, totalReviews: 178 },
  { name: 'Luxury Pedicure', category: 'nails', shortDescription: 'A blissful foot ritual with deep exfoliation and massage.', includes: ['Foot Soak','Scrub','Callus Removal','Massage','Mask','Polish'], duration: 60, price: 2500, memberPrice: 2125, isPopular: true, availableForHome: false, rating: 4.9, totalReviews: 198 },
  { name: 'Nail Art & Design', category: 'nails', shortDescription: 'Custom nail art that expresses your unique style.', includes: ['Base Prep','Design Consultation','Custom Art','Top Coat'], duration: 90, price: 3000, memberPrice: 2550, badge: 'Creative', availableForHome: false, rating: 4.8, totalReviews: 134 },
  // BRIDAL
  { name: 'Bridal Makeup', category: 'bridal', shortDescription: 'Flawless bridal looks that photograph beautifully.', includes: ['Skin Prep','Foundation','Eyes','Lips','Setting Spray','Trial Included'], duration: 120, price: 15000, memberPrice: 12750, badge: 'Premium', isPopular: true, isFeatured: true, availableForHome: true, homeSurcharge: 2000, rating: 5.0, totalReviews: 67 },
  { name: 'Bridal Package', category: 'bridal', shortDescription: 'Complete bridal beauty — from skin prep to final glam.', includes: ['Pre-Bridal Facial','Threading','Manicure & Pedicure','Bridal Makeup','Hair Styling','Draping Assistance'], duration: 300, price: 35000, memberPrice: 29750, badge: 'Complete Package', isPopular: true, isFeatured: true, availableForHome: true, homeSurcharge: 3000, rating: 5.0, totalReviews: 45 },
  { name: 'Pre-Bridal Glow Package', category: 'bridal', shortDescription: 'Three-session skin transformation in the month before your wedding.', includes: ['3x Brightening Facial','2x Full Body Wax','Threading','Manicure & Pedicure','Bridal Consultation'], duration: 240, price: 18000, memberPrice: 15300, availableForHome: false, rating: 4.9, totalReviews: 34 },
  // BODY CARE
  { name: 'Full Body Massage', category: 'body', shortDescription: 'Melt away tension with our signature Swedish massage.', includes: ['Aromatherapy Oil','Full Body Massage','Hot Towel Wrap','Relaxation Time'], duration: 60, price: 4500, memberPrice: 3825, badge: 'Bestseller', isPopular: true, isFeatured: true, availableForHome: true, homeSurcharge: 2000, rating: 4.9, totalReviews: 234 },
  { name: 'Deep Tissue Massage', category: 'body', shortDescription: 'Targeted pressure for deep muscle relief.', includes: ['Muscle Assessment','Deep Pressure Technique','Hot Stone','Stretching'], duration: 75, price: 5500, memberPrice: 4675, availableForHome: false, rating: 4.8, totalReviews: 123 },
  { name: 'Full Body Waxing', category: 'body', shortDescription: 'Smooth, hair-free skin with our gentle wax formula.', includes: ['Full Body Wax','Soothing Lotion','Post-Wax Care Kit'], duration: 90, price: 4000, memberPrice: 3400, availableForHome: false, rating: 4.7, totalReviews: 167 },
  { name: 'GlowHaven Signature Ritual', category: 'body', shortDescription: 'Our ultimate full-body luxury experience — the complete glow.', includes: ['Deep Cleansing Facial','Aromatherapy Body Massage 60min','Manicure & Pedicure','Head & Shoulder Massage','Herbal Tea & Refreshments'], duration: 150, price: 8499, memberPrice: 7224, badge: 'Signature', isPopular: true, isFeatured: true, availableForHome: false, rating: 5.0, totalReviews: 89 },
];

const makeSlug = (name) => name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

exports.seedServices = async () => {
  try {
    // Drop the broken slug index if it exists with null values, then recreate
    try {
      await Service.collection.dropIndex('slug_1');
    } catch (_) {} // ignore if doesn't exist

    const ops = SERVICES_SEED.map(s => {
      const slug = makeSlug(s.name);
      return {
        updateOne: {
          filter: { name: s.name },
          update: { $set: { ...s, slug } },
          upsert: true,
        }
      };
    });
    await Service.bulkWrite(ops);
    console.log('✅ Services seeded');
  } catch (err) {
    console.error('Service seed error:', err.message);
  }
};

exports.getServices = async (req, res) => {
  try {
    const { category, featured } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (featured === 'true') filter.isFeatured = true;
    const services = await Service.find(filter).sort({ isPopular: -1, price: 1 });
    res.json({ success: true, services });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getService = async (req, res) => {
  try {
    const service = await Service.findOne({ $or: [{ slug: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }] });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });
    res.json({ success: true, service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createService = async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteService = async (req, res) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Service deactivated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
