# GlowHaven — Luxury Women's Spa & Salon
### Full-Stack MERN Application

---

## 🌿 Brand
GlowHaven is a luxury women-only spa, salon, and beauty e-commerce platform.

**Tech Stack:** MongoDB Atlas · Express.js · React 18 + Vite · Node.js  
**Auth:** JWT + bcryptjs · **Payments:** Stripe · **Styling:** Tailwind CSS

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)
- Stripe test account

---

### 1. Clone & Install

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies  
cd ../client && npm install
```

---

### 2. Configure Environment Variables

**server/.env** — already created, update these:
```
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.mongodb.net/GlowHaven
STRIPE_SECRET_KEY=sk_test_YOUR_STRIPE_SECRET_KEY
JWT_SECRET=any_long_random_string_here
ADMIN_EMAIL=admin@glowhaven.com
ADMIN_PASSWORD=Admin@GlowHaven2026
```

**client/.env** — create this file:
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PK=pk_test_YOUR_STRIPE_PUBLISHABLE_KEY
```

---

### 3. MongoDB Atlas Setup
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) → Create free cluster
2. Database Access → Add user with password
3. Network Access → Allow from anywhere (0.0.0.0/0)
4. Connect → Drivers → Copy connection string
5. Paste in `server/.env` as `MONGO_URI`

---

### 4. Stripe Setup
1. Go to [stripe.com](https://stripe.com) → Create account
2. Dashboard → API Keys (test mode)
3. Copy **Secret key** → `server/.env` as `STRIPE_SECRET_KEY`
4. Copy **Publishable key** → `client/.env` as `VITE_STRIPE_PK`

**Test card:** `4242 4242 4242 4242` · Any future date · Any CVC

---

### 5. Run the Application

```bash
# Terminal 1 — Start server (port 5000)
cd server && npm run dev

# Terminal 2 — Start client (port 5173)
cd client && npm run dev
```

Open: **http://localhost:5173**

---

## 👤 Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@glowhaven.com | Admin@GlowHaven2026 |
| Customer | Register via Sign Up | Your choice |

---

## 📁 Project Structure

```
glowhaven/
├── server/
│   ├── models/           # MongoDB schemas (User, Service, Product, Staff, Appointment, Order, Review)
│   ├── controllers/      # Business logic + seed data
│   ├── routes/           # Express routers
│   ├── middleware/        # JWT auth guards
│   ├── config/           # DB connection, admin seeder
│   └── index.js          # Server entry point
│
└── client/
    ├── src/
    │   ├── pages/        # All 11 pages
    │   ├── components/   # Navbar, Footer, AuthModal, etc.
    │   ├── context/      # AuthContext, CartContext
    │   └── styles/       # Global CSS + design tokens
    └── index.html
```

---

## 🌐 API Endpoints

| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/services | Public |
| GET | /api/products | Public |
| GET | /api/staff | Public |
| POST | /api/appointments | Customer |
| GET | /api/appointments/my | Customer |
| GET | /api/appointments/all | Admin |
| POST | /api/orders | Customer |
| GET | /api/orders/my | Customer |
| POST | /api/payments/create-intent | Customer |
| POST | /api/payments/confirm | Customer |
| GET | /api/admin/stats | Admin |
| CRUD | /api/services/:id | Admin |
| CRUD | /api/products/:id | Admin |
| CRUD | /api/staff/:id | Admin |

---

## 🎨 Design System

```
Primary Background:  #FDFAF6  (warm cream)
Forest Green:        #3D5A47  (sage — buttons, accents)
Terracotta Rose:     #C4845A  (rose — highlights)
Antique Gold:        #B8860B  (gold — logo, stars)
Deep Text:           #2C3E2D
```

**Fonts:** Playfair Display (headings) · Cormorant Garamond (body serif) · DM Sans (UI)

---

## ✨ Features

- **Services:** 23 services across 6 categories (Face, Skin, Hair, Nails, Bridal, Body)
- **Shop:** 12 own-brand products with cart, wishlist, orders
- **Booking:** Date + time slot + staff selection + location type (in-salon / home visit)
- **Payments:** Stripe integration (PKR displayed, USD charged)
- **Authentication:** JWT, role-based (customer / admin)
- **Admin Dashboard:** Stats, all appointments with status management, CRUD for services/products/staff
- **Customer Dashboard:** My appointments, orders, profile, loyalty points
- **Membership Page:** Blush / Glow / Haven plans with comparison table + FAQ
- **Glassmorphism UI:** Glass panels, backdrop blur, hover animations throughout

---

*Built with ♡ for women, by women.*
