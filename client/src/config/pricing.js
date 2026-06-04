// ─── Single source of truth for all GlowHaven prices ───────────────────────
// Import from here in every component — never hardcode prices.

// ── Membership plans ──────────────────────────────────────────────────────────
export const MEMBERSHIP_PLANS = {
  blush: {
    key:     'blush',
    name:    'Blush',
    tagline: 'Perfect for monthly pampering',
    price:   7999,
    popular: false,
    icon:    '🌸',
    perks: [
      '1 Facial / month',
      '1 Massage (60 min)',
      'Nail Care',
      '10% off on Products',
      'Earn 1 Point / PKR 100',
    ],
  },
  glow: {
    key:     'glow',
    name:    'Glow',
    tagline: 'Our most popular choice',
    price:   13999,
    popular: true,
    icon:    '✨',
    perks: [
      '2 Facials / month',
      '1 Massage (60 min)',
      'Hair Spa / Haircut',
      '15% off on Products',
      'Priority Booking',
      'Earn 2 Points / PKR 100',
    ],
  },
  haven: {
    key:     'haven',
    name:    'Haven',
    tagline: 'The ultimate indulgence',
    price:   17999,
    popular: false,
    icon:    '🌿',
    perks: [
      '2 Facials / month',
      '2 Massages (60 min)',
      'Hair Services',
      '20% off on Products',
      'Priority Booking + Invites',
      'Earn 3 Points / PKR 100',
    ],
  },
};

// Convenience: ordered array for iteration (Blush → Glow → Haven)
export const MEMBERSHIP_PLANS_LIST = Object.values(MEMBERSHIP_PLANS);

// Convenience: price-only map
export const MEMBERSHIP_PRICES = {
  blush: MEMBERSHIP_PLANS.blush.price,
  glow:  MEMBERSHIP_PLANS.glow.price,
  haven: MEMBERSHIP_PLANS.haven.price,
};

// ── Product images — Cloudinary URLs (exact secure_urls from Cloudinary MCP) ──
// Keys must exactly match the product `name` field in the database seed.
export const PRODUCT_IMAGES = {
  'GlowHaven Nourish Shampoo':      'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930888/glowhaven_nourish_shampoo_dowyhx.png',
  'GlowHaven Nourish Conditioner':  'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930871/glowhaven_nourish_conditioner_fkwhzz.png',
  'GlowHaven Brightening Serum':    'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930863/brightening-serum_dulgkz.jpg',
  'GlowHaven Radiance Cream':       'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930859/radiance-cream_hsxpue.jpg',
  'GlowHaven Body Lotion':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930875/glowhaven_nourish_glow_body_lotion_jfg2g6.png',
  'GlowHaven Bath & Body Oil':      'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930861/bath-body-oil_rtdp1m.jpg',
  'GlowHaven Gentle Cleanser':      'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930884/glowhaven_gentle_cleanser_ug0p9w.png',
  'GlowHaven Hair Mask':            'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930867/glowhaven_hair_mask_exbn4p.png',
  'GlowHaven Leave-In Conditioner': 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930869/glowhaven_leave_in_conditioner_egjppk.png',
  'GlowHaven Scalp Revive Serum':   'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930873/glowhaven_scalp_revive_serum_p1hqpg.png',
  'GlowHaven Exfoliating Scrub':    'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930882/glowhaven_exfoliating_scrub_bvvcxa.png',
  'GlowHaven Shower Gel':           'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930877/glowhaven_shower_gel_cxyfhh.png',
};

/**
 * Returns the canonical Cloudinary image URL for a product.
 * Logs a warning if no URL is configured — a reminder to upload the asset.
 * @param {string} name - product.name from the database
 * @param {string} [fallback] - URL to use when the product has no configured image
 */
export function getProductImage(name, fallback = null) {
  const url = PRODUCT_IMAGES[name];
  if (!url) {
    console.warn(
      `[GlowHaven] No Cloudinary image configured for product: "${name}". ` +
      'Add an entry to client/src/config/pricing.js → PRODUCT_IMAGES.'
    );
  }
  return url || fallback || PRODUCT_IMAGES['GlowHaven Brightening Serum'];
}
