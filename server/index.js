const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');
const { seedAdmin } = require('./config/seedAdmin');
const { seedServices } = require('./controllers/servicesController');
const { seedProducts } = require('./controllers/productsController');
const { seedStaff } = require('./controllers/staffController');

connectDB().then(async () => {
  await seedAdmin();
  await seedServices();
  await seedProducts();
  await seedStaff();
});

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(mongoSanitize());
app.use(xss());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','PATCH'],
  allowedHeaders: ['Content-Type','Authorization'],
}));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',         authLimiter, require('./routes/auth'));
app.use('/api/services',     require('./routes/services'));
app.use('/api/products',     require('./routes/products'));
app.use('/api/staff',        require('./routes/staff'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/orders',       require('./routes/orders'));
app.use('/api/payments',     require('./routes/payments'));
app.use('/api/admin',        require('./routes/admin'));
app.use('/api/loyalty',      require('./routes/loyalty'));
app.use('/api/memberships',  require('./routes/memberships'));
app.use('/api/reviews',      require('./routes/reviews'));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'GlowHaven API running ✨' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✨ GlowHaven server running on port ${PORT}`));
