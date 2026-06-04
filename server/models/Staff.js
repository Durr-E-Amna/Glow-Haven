const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  firstName:    { type: String, required: true },
  lastName:     { type: String, required: true },
  role:         { type: String, enum: ['facialist','skin_specialist','hair_stylist','nail_artist','bridal_artist','massage_therapist','wellness_expert'], required: true },
  bio:          String,
  photo:        String,
  specializations: [String],
  experienceYears: Number,
  rating:       { type: Number, default: 5.0 },
  totalReviews: { type: Number, default: 0 },
  workingDays:  [String],
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  availability: [{
    day:       { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
    isWorking: { type: Boolean, default: true },
    start:     { type: String, default: '9:00 AM' },
    end:       { type: String, default: '7:00 PM' },
    breakFrom: String,
    breakTo:   String,
  }],
  leaveRequests: [{
    date:        { type: Date, required: true },
    reason:      String,
    status:      { type: String, enum: ['pending','approved','denied'], default: 'pending' },
    requestedAt: { type: Date, default: Date.now },
  }],
  isActive:     { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
