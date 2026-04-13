# 🏺 Golden Era - Antique Treasure Marketplace
### Developed by Omkar M. VeershaivWangi
**Golden Era** is a premium e-commerce platform dedicated to the curation and sale of exquisite antique treasures from around the world.

## 🚀 Built With
- **Frontend**: Next.js 15 (App Router), React, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes, MongoDB Atlas, Mongoose
- **Authentication**: Custom JWT-based Auth with OTP Verification
- **Payments**: Razorpay Integration
- **Emails**: Nodemailer (Gmail SMTP)

## � Project Structure
```text
antique/
├── app/                  # Next.js App Router (Pages & APIs)
│   ├── api/              # Backend API Endpoints
│   ├── dashboard/        # User & Admin Dashboard Pages
│   └── register/         # Auth Flows
├── components/           # Reusable UI Components
├── lib/                  # Utilities, Contexts, and Services
├── models/               # Mongoose Database Schemas
├── public/               # Static Assets (Images, Icons)
└── scripts/              # Database Maintenance Scripts
```

## �🛠️ Getting Started

### 1. Prerequisite
Ensure you have **Node.js 18+** and a **MongoDB Atlas** account.

### 2. Installation
```bash
npm install
```

### 3. Running the App
```bash
npm run dev
```

## ✨ Key Features
- **Curated Collection**: High-quality antique items with rich historical data and provenance tracking.
- **Admin Command Center**: Advanced CRUD for products, orders, and customer insights.
- **Secure Authentication**: OTP-verified registration and JWT-based session management.
- **Premium UX**: Fluid animations with Framer Motion and a responsive, high-performance UI.
- **Smart Cart & Wishlist**: Real-time synchronization with persistent cloud data and local storage.

## 🛠️ Technical Highlights
- **Serverless Architecture**: Built on Next.js 15 App Router for optimal performance.
- **Optimized Data Fetching**: Hybrid approach using both Server Components and Client Side Rendering for the fastest possible load times.
- **Database Scalability**: MongoDB Atlas integration with TTL indexes for OTPs and efficient connection pooling.
- **Clean Codebase**: Adheres to modern React patterns, modular components, and absolute pathing for maintainability.

## 🛡️ Security & Performance
- **Data Protection**: Sensitive environment variables protected by `.env.local` and never exposed on the client.
- **Password Security**: Modern hashing and OTP-based verification for critical account actions.
- **Image Optimization**: Automatic image resizing and lazy loading via Next.js `next/image` equivalent patterns.
- **Connection Handling**: Robust MongoDB connection singleton to prevent socket exhaustion.

## 🗺️ Future Roadmap
- [ ] Multi-currency support for international buyers.
- [ ] Real-time auction system with WebSockets.
- [ ] AI-driven antique valuation tool.
- [ ] Progressive Web App (PWA) support.

---
*Preserving history, one treasure at a time.*