const Staff = require('../models/Staff');
const User  = require('../models/User');

const STAFF_SEED = [
  {
    firstName: 'Sana', lastName: 'Ali', email: 'sana.ali@glowhaven.com',
    role: 'facialist',
    bio: 'Senior facialist with 8 years of experience in advanced skin treatments and anti-aging therapies.',
    specializations: ['Anti-Aging','Brightening','Acne Treatment'],
    experienceYears: 8, rating: 5.0, totalReviews: 89,
    workingDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
  },
  {
    firstName: 'Areeba', lastName: 'Khan', email: 'areeba.khan@glowhaven.com',
    role: 'skin_specialist',
    bio: 'Certified skin specialist specializing in threading, waxing, and skin care treatments.',
    specializations: ['Threading','Facial Wax','Chemical Peels'],
    experienceYears: 5, rating: 4.9, totalReviews: 134,
    workingDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
  },
  {
    firstName: 'Mehwish', lastName: 'Raza', email: 'mehwish.raza@glowhaven.com',
    role: 'hair_stylist',
    bio: 'Creative hair stylist passionate about color, cuts, and transformations that boost confidence.',
    specializations: ['Hair Color','Balayage','Keratin','Bridal Hair'],
    experienceYears: 7, rating: 4.9, totalReviews: 167,
    workingDays: ['Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
  },
  {
    firstName: 'Hina', lastName: 'Mansoor', email: 'hina.mansoor@glowhaven.com',
    role: 'nail_artist',
    bio: 'Nail art expert with a flair for intricate designs and flawless gel applications.',
    specializations: ['Nail Art','Gel Manicure','Nail Extensions','Pedicure'],
    experienceYears: 4, rating: 4.8, totalReviews: 112,
    workingDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
  },
  {
    firstName: 'Iqra', lastName: 'Malik', email: 'iqra.malik@glowhaven.com',
    role: 'bridal_artist',
    bio: 'Award-winning bridal makeup artist creating timeless looks for your most special day.',
    specializations: ['Bridal Makeup','Party Glam','Airbrush','Editorial'],
    experienceYears: 10, rating: 5.0, totalReviews: 78,
    workingDays: ['Wednesday','Thursday','Friday','Saturday','Sunday'],
  },
  {
    firstName: 'Saba', lastName: 'Noor', email: 'saba.noor@glowhaven.com',
    role: 'massage_therapist',
    bio: 'Certified massage therapist trained in Swedish, deep tissue, and aromatherapy techniques.',
    specializations: ['Swedish Massage','Deep Tissue','Hot Stone','Aromatherapy'],
    experienceYears: 6, rating: 4.9, totalReviews: 145,
    workingDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
  },
];

exports.seedStaff = async () => {
  try {
    for (const s of STAFF_SEED) {
      const { email, ...staffFields } = s;

      // Upsert Staff document (don't overwrite userId if already set)
      let staff = await Staff.findOneAndUpdate(
        { firstName: staffFields.firstName, lastName: staffFields.lastName },
        { $set: staffFields },
        { upsert: true, new: true }
      );

      // Create User account if not yet exists
      let userDoc = await User.findOne({ email });
      if (!userDoc) {
        userDoc = await User.create({
          firstName: staff.firstName,
          lastName:  staff.lastName,
          email,
          password: 'Staff@GlowHaven2026',
          role:     'staff',
          staffId:  staff._id,
        });
      }

      // Ensure cross-links are set
      if (!staff.userId) {
        await Staff.findByIdAndUpdate(staff._id, { userId: userDoc._id });
      }
      if (!userDoc.staffId) {
        await User.findByIdAndUpdate(userDoc._id, { staffId: staff._id });
      }
    }
    console.log('✅ Staff seeded');
  } catch (err) {
    console.error('Staff seed error:', err.message);
  }
};

exports.getStaff = async (req, res) => {
  try {
    const staff = await Staff.find({ isActive: true }).sort({ rating: -1 });
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createStaff = async (req, res) => {
  try {
    const staff = await Staff.create(req.body);
    res.status(201).json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteStaff = async (req, res) => {
  try {
    await Staff.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/staff/:id/availability  (admin)
exports.updateStaffAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    const staff = await Staff.findByIdAndUpdate(req.params.id, { availability }, { new: true });
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
