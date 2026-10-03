# HR Jewellers & Sons — Luxury Digital Storefront & Management Vault

> **Official Storefront & Admin Portal for HR Jewellers & Sons (Est. 1996, Bikaner, Rajasthan)**  
> Certified BIS Hallmarked Gold, Diamond Solitaires, Polki Heritage Jewelry, Bullion, and 11+1 Gold Savings Scheme (GRP).

---

## 📖 Complete Documentation
For full technical specifications, architecture diagrams, data schemas, API endpoints, environment variable references, and operations runbooks, please refer to the official handover document:
👉 **[PROJECT_HANDOVER_DOCUMENTATION.md](./PROJECT_HANDOVER_DOCUMENTATION.md)**

---

## 🚀 Key Features

* 🌟 **Luxury Storefront:** React 19, Tailwind CSS v4, Framer Motion animations, and Web Audio API synthesized gold chimes.
* 📈 **Dynamic Live Rate Engine:** Real-time gold (24K, 22K, 20K, 18K, 14K, 9K) and silver (999, 925 Sterling) price recalculation across the entire catalog.
* 💳 **Razorpay Checkout & Payments:** End-to-end checkout with server-side HMAC-SHA256 signature verification.
* 🧾 **Automated GST Tax Invoices:** Serverless PDF generation (`/api/download-invoice`) adhering to Indian GST and BIS Hallmarking requirements.
* ✉️ **Multi-Tier Email Notifications:** Instant order confirmation, GRP enrollment, consultation bookings, and status updates with attached PDF invoices.
* 🏦 **11+1 Gold Saving Scheme (GRP):** Interactive savings calculator and online KYC enrollment portal.
* 🔐 **Admin Management Vault:** Secure dashboard for rate management, order lifecycle handling, product catalog CRUD, and customer CRM.

---

## 🛠️ Quick Start

### 1. Installation
```bash
git clone https://github.com/ShreeBallabh123/HR_Jewellers-Sons.git
cd HR_Jewellers-Sons
npm install
```

### 2. Environment Setup
Configure your `.env.local` file with your Firebase, Razorpay, Cloudinary, and SMTP credentials (see [PROJECT_HANDOVER_DOCUMENTATION.md](./PROJECT_HANDOVER_DOCUMENTATION.md) for the exact schema).

### 3. Run Locally
```bash
# Start Vite development server
npm run dev

# (Optional) Run Vercel Serverless Functions locally
npx vercel dev
```

### 4. Build for Production
```bash
npm run build
```

---

## 🏛️ Brand & Support
* **Showroom Address:** Station Road, Kote Gate & Tilak Nagar, Bikaner, Rajasthan 334001
* **Customer Concierge:** +91 97838 43978
* **Email:** hrjewellerssons@gmail.com
