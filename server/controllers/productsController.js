const Product = require('../models/Product');

const PRODUCTS_SEED = [
  { name: 'GlowHaven Nourish Shampoo',     image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930888/glowhaven_nourish_shampoo_dowyhx.png',         category: 'shampoo',    shortDescription: 'Salon-grade cleansing with argan oil and keratin.',            price: 1450, memberPrice: 1233, badge: 'Bestseller',      isFeatured: true,  isBestSeller: true,  rating: 4.8, totalReviews: 124, benefits: ['Strengthens hair','Reduces breakage','Adds shine','Sulphate-free'] },
  { name: 'GlowHaven Nourish Conditioner', image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930871/glowhaven_nourish_conditioner_fkwhzz.png',      category: 'conditioner', shortDescription: 'Deep conditioning with shea butter and silk proteins.',         price: 1450, memberPrice: 1233, badge: 'Bestseller',      isFeatured: true,  isBestSeller: true,  rating: 4.7, totalReviews:  98, benefits: ['Deep moisturisation','Detangles','Frizz control','Color safe'] },
  { name: 'GlowHaven Brightening Serum',   image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930863/brightening-serum_dulgkz.jpg',                  category: 'serum',      shortDescription: 'Vitamin C & niacinamide serum for luminous skin.',            price: 2350, memberPrice: 1998, badge: 'New Launch',      isFeatured: true,  isBestSeller: false, rating: 4.9, totalReviews: 156, benefits: ['Brightens','Reduces dark spots','Antioxidant protection','Light texture'] },
  { name: 'GlowHaven Radiance Cream',      image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930859/radiance-cream_hsxpue.jpg',                     category: 'cream',      shortDescription: 'Luxurious moisturiser for plump, glowing skin.',             price: 1950, memberPrice: 1658, badge: null,              isFeatured: true,  isBestSeller: true,  rating: 4.8, totalReviews: 112, benefits: ['24hr hydration','Plumping effect','Non-greasy','All skin types'] },
  { name: 'GlowHaven Body Lotion',         image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930875/glowhaven_nourish_glow_body_lotion_jfg2g6.png', category: 'body',       shortDescription: 'Silky body lotion infused with rose and jasmine.',           price: 1750, memberPrice: 1488, badge: null,              isFeatured: true,  isBestSeller: false, rating: 4.6, totalReviews:  88, benefits: ['Fast absorbing','Long lasting fragrance','Soft skin','Natural extracts'] },
  { name: 'GlowHaven Bath & Body Oil',     image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930861/bath-body-oil_rtdp1m.jpg',                      category: 'body',       shortDescription: 'Luxurious dry oil blend for silky, scented skin.',          price: 1950, memberPrice: 1658, badge: null,              isFeatured: true,  isBestSeller: false, rating: 4.7, totalReviews:  74, benefits: ['Non-greasy','Aromatherapy','Skin softening','Vitamin E rich'] },
  { name: 'GlowHaven Gentle Cleanser',     image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930884/glowhaven_gentle_cleanser_ug0p9w.png',          category: 'cream',      shortDescription: 'Milky gel cleanser for all skin types.',                     price: 1350, memberPrice: 1148, badge: null,              isFeatured: false, isBestSeller: false, rating: 4.8, totalReviews:  85, benefits: ['Gentle formula','pH balanced','Removes impurities','Hydrating'] },
  { name: 'GlowHaven Hair Mask',           image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930867/glowhaven_hair_mask_exbn4p.png',                category: 'hair_care',  shortDescription: 'Weekly intensive repair mask for damaged hair.',            price: 1950, memberPrice: 1658, badge: 'Cult Favourite',  isFeatured: false, isBestSeller: true,  rating: 4.9, totalReviews:  96, benefits: ['Deep repair','Protein boost','Silky smooth','Salon results at home'] },
  { name: 'GlowHaven Leave-In Conditioner',image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930869/glowhaven_leave_in_conditioner_egjppk.png',     category: 'conditioner', shortDescription: 'Lightweight leave-in spray for daily hair care.',          price: 1650, memberPrice: 1403, badge: null,              isFeatured: false, isBestSeller: false, rating: 4.7, totalReviews:  78, benefits: ['No rinse formula','Detangles','Heat protection','Adds shine'] },
  { name: 'GlowHaven Scalp Revive Serum',  image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930873/glowhaven_scalp_revive_serum_p1hqpg.png',       category: 'serum',      shortDescription: 'Targeted scalp treatment for healthy hair growth.',          price: 2150, memberPrice: 1828, badge: 'New',             isFeatured: false, isBestSeller: false, rating: 4.6, totalReviews:  64, benefits: ['Stimulates growth','Reduces dandruff','Nourishes follicles','Lightweight'] },
  { name: 'GlowHaven Exfoliating Scrub',   image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930882/glowhaven_exfoliating_scrub_bvvcxa.png',        category: 'body',       shortDescription: 'Sugar & walnut scrub for baby-soft skin.',                  price: 1450, memberPrice: 1233, badge: null,              isFeatured: false, isBestSeller: false, rating: 4.8, totalReviews:  67, benefits: ['Removes dead skin','Brightens','Improves circulation','Natural ingredients'] },
  { name: 'GlowHaven Shower Gel',          image: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930877/glowhaven_shower_gel_cxyfhh.png',               category: 'body',       shortDescription: 'Luxurious foaming shower gel with jasmine extract.',        price: 1350, memberPrice: 1148, badge: null,              isFeatured: false, isBestSeller: false, rating: 4.7, totalReviews:  74, benefits: ['Moisturising','Long-lasting fragrance','Gentle formula','pH balanced'] },
];

const makeSlug = (name) => name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

exports.seedProducts = async () => {
  try {
    // Drop broken slug index if it has null values
    try {
      await Product.collection.dropIndex('slug_1');
    } catch (_) {}

    const ops = PRODUCTS_SEED.map(p => {
      const slug = makeSlug(p.name);
      return {
        updateOne: {
          filter: { name: p.name },
          update: { $set: { ...p, slug } },
          upsert: true,
        }
      };
    });
    await Product.bulkWrite(ops);
    console.log('✅ Products seeded');
  } catch (err) {
    console.error('Product seed error:', err.message);
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { category, featured, bestseller } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (featured === 'true') filter.isFeatured = true;
    if (bestseller === 'true') filter.isBestSeller = true;
    const products = await Product.find(filter).sort({ isBestSeller: -1, isFeatured: -1 });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Product deactivated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user._id);
    const pid = req.params.id;
    const idx = user.wishlist.findIndex(w => w.toString() === pid);
    if (idx > -1) user.wishlist.splice(idx, 1);
    else user.wishlist.push(pid);
    await user.save();
    res.json({ success: true, wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
