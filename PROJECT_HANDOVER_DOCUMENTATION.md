# HR JEWELLERS & SONS — OFFICIAL PROJECT HANDOVER DOCUMENTATION

**Project Name:** HR Jewellers & Sons — Next-Gen Luxury Storefront & Management Vault  
**Client / Brand:** HR Jewellers & Sons (Established 1996, Bikaner, Rajasthan)  
**Version:** 1.0.0 (Production Release)  
**Handover Date:** October 2026  
**Primary Tech Stack:** React 19, Vite, Tailwind CSS v4, Firebase Firestore & Auth, Vercel Serverless Functions, Razorpay, Cloudinary, Nodemailer, PDFKit  

---

## 1. Executive Summary & Project Overview

The **HR Jewellers & Sons** digital platform is an end-to-end luxury e-commerce web application and enterprise management system designed specifically for traditional and contemporary Indian jewellery retail. 

The application marries royal Bikaneri heritage aesthetics with modern e-commerce engineering, featuring dynamic live metal rate recalculations, automated BIS-hallmarked GST invoice generation, Razorpay payment processing, an interactive 11+1 Gold Savings Scheme (GRP) portal, and an administrative vault for inventory and order management.

---

## 2. System Architecture & Technology Stack

```
                                  ┌────────────────────────┐
                                  │      Client Layer      │
                                  │  React 19 + Tailwind   │
                                  │  Framer Motion + Audio │
                                  └───────────┬────────────┘
                                              │
                     ┌────────────────────────┴────────────────────────┐
                     ▼                                                 ▼
        ┌─────────────────────────┐                       ┌─────────────────────────┐
        │    Firebase Cloud       │                       │    Vercel Serverless    │
        │  • Firestore (NoSQL)    │                       │  • Razorpay Orders      │
        │  • Authentication       │                       │  • Payment Verification │
        │  • Storage Assets       │                       │  • PDF Invoice Engine   │
        └─────────────────────────┘                       │  • Multi-Tier Email     │
                                                          │  • Cloudinary Upload    │
                                                          └───────────┬─────────────┘
                                                                      │
                                        ┌─────────────────────────────┴───────────────┐
                                        ▼                                             ▼
                          ┌───────────────────────────┐                 ┌───────────────────────────┐
                          │    Razorpay Gateway API   │                 │     SMTP / Email Engine   │
                          │  • Payment Authorization  │                 │  • Nodemailer / Gmail     │
                          │  • Webhooks & Signatures  │                 │  • Resend / Brevo         │
                          └───────────────────────────┘                 └───────────────────────────┘
```

### Core Technologies

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19, Vite 8 | Ultra-fast SPA with Hot Module Replacement & code splitting |
| **Styling & UI** | Tailwind CSS v4, Lucide React | Custom luxury theme tokens, gold gradients, glassmorphism |
| **Micro-Interactions** | Framer Motion, GSAP, Web Audio API | Smooth page transitions and synthetic luxury sound cues |
| **Database & Auth** | Google Firebase Firestore & Auth | Real-time synchronized product catalog, rates, orders, and sessions |
| **Media Hosting** | Cloudinary CDN & Firebase Storage | Optimized WebP/AVIF images with automatic responsive delivery |
| **Payment Gateway** | Razorpay Node.js SDK | UPI, Credit/Debit Cards, Net Banking, EMI with HMAC-SHA256 signature verification |
| **Document Generation**| PDFKit | Server-side automated BIS & GST-compliant PDF Tax Invoices |
| **Transactional Email**| Nodemailer / Resend / Brevo | HTML email alerts with PDF invoice attachments |
| **Hosting & CI/CD** | Vercel | Global edge CDN, automated deployments, custom caching headers |

---

## 3. Project Structure & Codebase Map

```
HR _Soni/
├── api/                                    # Vercel Serverless Backend API
│   ├── utils/
│   │   └── generate-invoice-pdf.js         # PDFKit GST-compliant Tax Invoice Generator
│   ├── create-firestore-doc.js             # Fallback secure document creator
│   ├── create-order.js                     # Razorpay Order initiation endpoint
│   ├── download-invoice.js                 # Dynamic PDF Invoice download endpoint
│   ├── send-email.js                       # Multi-provider email dispatcher with attachments
│   ├── send-order-status-notification.js   # Order tracking status change emailer
│   ├── upload-image.js                     # Cloudinary image upload handler
│   └── verify-payment.js                   # HMAC-SHA256 cryptographic payment verification
├── public/                                 # Static assets (favicons, robots.txt, sitemaps)
├── src/
│   ├── assets/                             # Brand assets, luxury backgrounds, jewelry cutouts
│   ├── api/                                # Frontend API clients (booking, products, rates, upload)
│   ├── components/                         # Reusable UI Components
│   │   ├── Navbar.jsx                      # Luxury navigation with mega-menu and search
│   │   ├── Header.jsx                      # Sticky rate-ticker top bar
│   │   ├── Footer.jsx                      # Full sitemap, branch details, hallmarks, newsletter
│   │   ├── CartDrawer.jsx                  # Slide-out interactive shopping cart
│   │   ├── CustomerAccountModal.jsx        # Order tracking, invoice downloads, profile hub
│   │   ├── Modal.jsx                       # Reusable accessible modal
│   │   └── Loader.jsx                      # Luxury golden spinner / skeleton loader
│   ├── contexts/                           # Global State Management
│   │   ├── AppProviders.jsx                # Unified Context tree wrapper
│   │   ├── AuthContext.jsx                 # User & Admin authentication provider
│   │   ├── CartContext.jsx                 # Cart state and localStorage persistence
│   │   ├── ProductContext.jsx              # Product catalog and realtime updates
│   │   ├── RatesContext.jsx                # Gold and silver rates state
│   │   ├── SavingsContext.jsx              # 11+1 GRP Scheme state
│   │   ├── ThemeContext.jsx                # Luxury Light Theme configuration
│   │   └── WishlistContext.jsx             # Wishlist management
│   ├── forms/                              # Interactive form components (Login, Booking, etc.)
│   ├── hooks/                              # Custom React Hooks for domain logic
│   ├── layouts/                            # MainLayout & AdminLayout
│   ├── pages/                              # Main Customer-Facing Views
│   │   ├── Home.jsx                        # Hero banner, featured collections, story, live rates
│   │   ├── Collections.jsx                 # Filterable catalog (metal, purity, price, gender)
│   │   ├── ProductDetail.jsx               # PDP with real-time price calculator & specifications
│   │   ├── GoldReserve.jsx                 # Live market rate cards & historical analysis
│   │   ├── Savings.jsx                     # 11+1 GRP Scheme calculator & benefits
│   │   ├── SavingsEnroll.jsx               # Scheme enrollment form with payment & KYC
│   │   ├── Checkout.jsx                    # Multi-step checkout with Razorpay & invoice preview
│   │   ├── GoldCoins.jsx                   # 24K & 22K certified coins & bullion portal
│   │   ├── Heritage.jsx                    # History, craftsmanship, and Bikaneri legacy
│   │   ├── Valuation.jsx                   # Old gold exchange & valuation calculator
│   │   ├── Showrooms.jsx                   # Store locations, map pins, contact numbers
│   │   ├── Offers.jsx                      # Festival discounts and seasonal campaigns
│   │   ├── AboutUs.jsx                     # Brand story, artisan profiles, certifications
│   │   ├── TermsAndConditions.jsx          # Comprehensive legal terms
│   │   ├── PrivacyPolicy.jsx               # Privacy policy & data protection
│   │   └── admin/                          # Admin Portal Sub-modules
│   │       ├── AdminDashboard.jsx          # Revenue metrics, quick stats, chart visualizations
│   │       ├── AdminProducts.jsx           # Full CRUD product catalog manager
│   │       ├── AdminCategories.jsx         # Category & inventory hierarchy
│   │       ├── AdminOrders.jsx             # Order lifecycle management & invoice trigger
│   │       ├── AdminCustomers.jsx          # CRM: Customer directory, scheme members, leads
│   │       ├── GoldRateManagement.jsx      # Live gold & silver rate editor
│   │       └── AdminSecurity.jsx           # Vault password & administrator access settings
│   ├── services/                           # Pure business logic services (Pricing, Storage, Rates)
│   ├── utils/                              # Formatters, image compressors, pricing math
│   ├── App.jsx                             # Main routing coordinator & lazy loader
│   ├── Admin.jsx                           # Admin portal entry point & authentication guard
│   ├── firebase.js                         # Firebase client SDK initialization
│   ├── index.css                           # Design tokens, custom utilities, fonts
│   └── main.jsx                            # React 19 bootstrap entry
├── .env.local                              # Local environment credentials (template below)
├── backup-cloudinary-images.js             # Utility to create local backups of Cloudinary assets
├── import-images.js                        # Batch image importer & Firestore migrator
├── upload-client-images.js                 # Bulk client asset uploader
├── vercel.json                             # Caching policies and SPA rewrite routing
├── vite.config.js                          # Vite build options, chunks splitting, Tailwind plugin
└── package.json                            # Project scripts & dependencies
```

---

## 4. Key Functional Features & Workflows

### 4.1. Real-Time Pricing Calculation Engine (`pricing.js`)
Jewellery prices dynamically adapt to the latest market gold and silver rates configured in the Admin panel.
* **Formula:**
  $$\text{Base Metal Value} = \text{Net Weight (g)} \times \left(\text{Rate per 10g} / 10\right) \times \text{Purity Multiplier}$$
  $$\text{Making Charges} = \text{Percentage or Flat Making Fee}$$
  $$\text{Subtotal} = \text{Base Metal Value} + \text{Making Charges} + \text{Stone/Gem Value}$$
  $$\text{GST (3\%)} = \text{Subtotal} \times 0.03$$
  $$\text{Final Price} = \text{Subtotal} + \text{GST} - \text{Discount}$$
* **Supported Purities:**
  * Gold: 24K (100%), 22K (91.67%), 20K (83.33%), 18K (75.00%), 14K (58.33%), 9K (37.50%)
  * Silver: 999 Fine Silver (100%), 925 Sterling Silver (92.5%), Normal Silver (90%)

### 4.2. 11+1 Gold Saving Scheme (GRP)
* Customers pay fixed monthly installments for 11 months.
* HR Jewellers contributes the 12th month bonus installment.
* Customers can enroll online, enter KYC details, and track their savings in their account.

### 4.3. Razorpay Checkout & Payment Verification
1. Client selects items and initiates checkout in `Checkout.jsx`.
2. Client calls `/api/create-order` with the order amount in paise.
3. Razorpay standard modal opens.
4. On completion, payload is verified server-side in `/api/verify-payment` using `crypto.createHmac('sha256', RAZORPAY_KEY_SECRET)` with timing-safe string comparison.
5. On successful verification, the order is registered in Firestore `orders` collection, an automated GST invoice is rendered, and an email confirmation is sent.

### 4.4. Automated GST Invoice PDF Engine (`generate-invoice-pdf.js`)
* Generates professional PDF invoices formatted to Indian taxation standards.
* Features:
  * Company GSTIN: `08AASFH1262R1ZM` (Rajasthan)
  * Unique Invoice Numbering: `HRJ/YYYY/XXXXXX`
  * HUID (Hallmark Unique Identification) & BIS Hallmark declaration
  * Detailed item breakdown with Net Weight, Purity, Making Charges, GST (CGST 1.5% + SGST 1.5% or IGST 3%)
  * Bank details for RTGS/NEFT/UPI transfer

### 4.5. Admin Management Vault (`/admin`)
* **Live Gold/Silver Rate Control:** One-click rate adjustments instantly cascade across the entire catalog and checkout calculations.
* **Order Management & Status Progression:** Progress orders through `Pending` $\rightarrow$ `Processing` $\rightarrow$ `Shipped / Ready for Pickup` $\rightarrow$ `Delivered / Completed`. Status changes automatically trigger customer notification emails.
* **Product Management:** Add/edit products with multi-image support, stock availability toggles, custom making charges, stone charges, and category tags.
* **Customer CRM:** Centralized view of orders, consultation appointments, bespoke design requests, and scheme enrollments.

---

## 5. Environment Variables & Credentials Setup

Create a `.env.local` file in the project root for local development, and configure these in **Vercel Settings $\rightarrow$ Environment Variables** for production:

```env
# =================================================================
# FIREBASE CLIENT (Required for Frontend Web App)
# =================================================================
VITE_FIREBASE_API_KEY=AIzaSyDa374dd6f813a482c0a5954b7a1e6a4d7ab4b
VITE_FIREBASE_AUTH_DOMAIN=hr-jewellery.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=hr-jewellery
VITE_FIREBASE_STORAGE_BUCKET=hr-jewellery.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=29247600174
VITE_FIREBASE_APP_ID=1:29247600174:web:da374dd6f813a482c0a595
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# =================================================================
# RAZORPAY PAYMENT GATEWAY (Required for Checkout & Verification)
# =================================================================
VITE_RAZORPAY_KEY_ID=rzp_live_TjSF5XsxRRxyV1
RAZORPAY_KEY_ID=rzp_live_TjSF5XsxRRxyV1
RAZORPAY_KEY_SECRET=AF17RghPWfEa5WDNsMj4QXwc

# =================================================================
# CLOUDINARY MEDIA (Required for Image Uploads)
# =================================================================
VITE_CLOUDINARY_CLOUD_NAME=dghb1tqms
VITE_CLOUDINARY_UPLOAD_PRESET=hr_jewellers_preset
CLOUDINARY_CLOUD_NAME=dghb1tqms
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# =================================================================
# TRANSACTIONAL EMAIL (Nodemailer / Gmail App Password / SMTP)
# =================================================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=hrjewellerssons@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM="HR Jewellers & Sons <hrjewellerssons@gmail.com>"

# Optional Alternative Email Providers:
# RESEND_API_KEY=re_xxxxxxxxxxxx
# BREVO_API_KEY=xkeysib-xxxxxxxxxxxx
```

---

## 6. Database Schema Reference (Firestore Collections)

### 1. `products`
```json
{
  "id": "prod_101",
  "name": "22K Bikaneri Kundan Choker Necklace",
  "category": "Necklaces",
  "subCategory": "Bridal",
  "metal": "Gold",
  "purity": "22K",
  "grossWeight": 48.5,
  "netWeight": 42.0,
  "makingChargePerGram": 650,
  "makingChargePercentage": 0,
  "stoneCharges": 12000,
  "description": "Authentic Jadau Kundan bridal choker set handcrafted by master artisans in Bikaner.",
  "images": [
    "https://res.cloudinary.com/dghb1tqms/image/upload/v1/jewellery/choker_1.webp"
  ],
  "featured": true,
  "inStock": true,
  "stockCount": 3,
  "huid": "HUID982741",
  "createdAt": "2026-10-01T10:00:00.000Z"
}
```

### 2. `rates` (Document: `current`)
```json
{
  "gold24k": 76500,
  "gold22k": 70125,
  "gold18k": 57375,
  "silver1kg": 92000,
  "silver1g": 92.0,
  "platinum1g": 3450,
  "lastUpdated": "2026-10-03T18:00:00.000Z",
  "updatedBy": "Super Admin"
}
```

### 3. `orders`
```json
{
  "id": "HRJ-ORD-2026-8941",
  "orderId": "HRJ-ORD-2026-8941",
  "invoiceNo": "HRJ/2026/8941",
  "customerName": "Ramesh Sharma",
  "customerEmail": "ramesh.sharma@example.com",
  "customerPhone": "+91 98765 43210",
  "deliveryType": "delivery",
  "shippingAddress": {
    "street": "14, Rani Bazar",
    "city": "Bikaner",
    "state": "Rajasthan",
    "pincode": "334001"
  },
  "items": [
    {
      "id": "prod_101",
      "name": "22K Bikaneri Kundan Choker",
      "quantity": 1,
      "purity": "22K",
      "weight": 42.0,
      "price": 325000
    }
  ],
  "subtotal": 325000,
  "gst": 9750,
  "totalAmount": 334750,
  "paymentMethod": "Razorpay",
  "paymentStatus": "PAID",
  "razorpayPaymentId": "pay_O7d8as9df7a",
  "razorpayOrderId": "order_O7d7s6df876",
  "orderStatus": "processing",
  "createdAt": "2026-10-03T14:30:00.000Z"
}
```

### 4. `savings_enrollments`
```json
{
  "id": "grp_enroll_501",
  "customerName": "Pooja Verma",
  "phone": "+91 94140 12345",
  "email": "pooja.v@example.com",
  "city": "Bikaner",
  "monthlyAmount": 5000,
  "totalMonths": 11,
  "bonusMonth": 1,
  "totalMaturityValue": 60000,
  "branch": "Tilak Nagar Showroom",
  "aadhaarNumber": "XXXX-XXXX-8912",
  "status": "active",
  "createdAt": "2026-10-02T11:20:00.000Z"
}
```

### 5. `consultations`
```json
{
  "id": "consult_301",
  "name": "Amit Singhal",
  "phone": "+91 98290 54321",
  "email": "amit.singhal@example.com",
  "date": "2026-10-15",
  "time": "04:00 PM",
  "requestType": "Bridal Trousseau Consultation",
  "notes": "Looking for Polki sets for daughter's wedding in December.",
  "status": "confirmed",
  "createdAt": "2026-10-03T09:15:00.000Z"
}
```

---

## 7. Operations & Administration Runbook

### 7.1. Daily Gold & Silver Rate Update
1. Navigate to `/admin` and log in with vault credentials.
2. Select **Pricing (Gold & Silver Rates)** from the sidebar navigation.
3. Enter the morning MCX / Rajasthan Bullion Association benchmark rates for 24K Gold (per 10g) and Silver (per 1kg).
4. Click **Publish Rates to Storefront**.
5. All item prices across the customer catalog, cart, and calculators update in real time.

### 7.2. Order Processing & Shipment Tracking
1. Open **Orders & Bookings** tab in Admin.
2. View pending orders, click **View Details** to inspect item specs and payment status.
3. Update status:
   * **Processing:** Artisan packing & hallmarking verification.
   * **Shipped / Ready for Pickup:** Enter courier name and AWB tracking number (or showroom counter details).
   * **Delivered:** Handed over to customer.
4. The system automatically sends branded transactional email updates with the customer's GST invoice attached.

### 7.3. Adding New Inventory / Products
1. Open **Product Management** tab in Admin.
2. Click **+ Add New Ornament**.
3. Fill in Title, Category, Purity, Net Weight, and Making Charges.
4. Upload high-definition photos (automatically compressed and hosted via Cloudinary).
5. Click **Save Product**. The product is immediately live on the storefront.

---

## 8. Deployment & Hosting Guide

### 8.1. Local Development
```bash
# 1. Clone repository & install dependencies
git clone https://github.com/ShreeBallabh123/HR_Jewellers-Sons.git
cd HR_Jewellers-Sons
npm install

# 2. Start local Vite development server
npm run dev

# 3. Test Vercel Serverless Functions locally (optional)
npx vercel dev
```

### 8.2. Production Build & Deployment on Vercel
```bash
# Build production bundle
npm run build

# Deploy to Vercel
npx vercel --prod
```
* Continuous Deployment is linked to the `main` branch on GitHub.
* Pushing to `main` automatically triggers a zero-downtime production deployment on Vercel.

---

## 9. Security, Maintenance & Best Practices

1. **Payment Security:**
   * Never process payments strictly on client-side confirmation. Always verify the `razorpay_signature` cryptographically via `/api/verify-payment`.
2. **Environment Variables Security:**
   * Keep `RAZORPAY_KEY_SECRET`, `CLOUDINARY_API_SECRET`, and `SMTP_PASS` strictly in serverless environment variables. Never expose them with `VITE_` prefixes.
3. **Admin Vault Access:**
   * Change default admin passwords periodically via the **Security** tab in the admin panel.
4. **Media Storage:**
   * Utilize `backup-cloudinary-images.js` periodically to maintain an offline archive of product assets.

---

## 10. Contact & Support Escalation

* **Project Repository:** [GitHub - ShreeBallabh123/HR_Jewellers-Sons](https://github.com/ShreeBallabh123/HR_Jewellers-Sons)
* **Lead Client / Brand:** HR Jewellers & Sons, Bikaner, Rajasthan
* **Customer Concierge:** `+91 97838 43978`
* **Official Communications:** `hrjewellerssons@gmail.com`

---

*Handover document compiled and signed for official release.*
