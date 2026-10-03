import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputPath = path.join(__dirname, 'HR_Jewellers_Project_Handover_Documentation.pdf');
const logoPath = path.join(__dirname, 'src', 'assets', 'logo.png');

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 50, bottom: 50, left: 45, right: 45 },
  bufferPages: true,
  autoFirstPage: true
});

const writeStream = fs.createWriteStream(outputPath);
doc.pipe(writeStream);

// Luxury Palette
const GOLD = '#996515';
const GOLD_ACCENT = '#D4AF37';
const GOLD_LIGHT = '#F9F5EC';
const DARK = '#1A1A1A';
const BODY_TEXT = '#333333';
const MUTED = '#666666';
const BORDER_COLOR = '#E0D2B4';
const CODE_BG = '#242424';
const CODE_TEXT = '#E6C687';

const pageWidth = 595.28;
const pageHeight = 841.89;
const contentWidth = pageWidth - 90; // 505.28

// Helper: Check available space, add new page if needed
function ensureSpace(neededHeight) {
  if (doc.y + neededHeight > pageHeight - 60) {
    doc.addPage();
  }
}

// Helper: Section Title
function addSectionTitle(title, number) {
  ensureSpace(45);
  doc.moveDown(0.6);
  
  const y = doc.y;
  doc.rect(45, y, 4, 18).fill(GOLD);
  doc.fillColor(DARK).font('Helvetica-Bold').fontSize(14).text(`  ${number}. ${title}`, 52, y + 2);
  doc.moveDown(0.4);
  doc.strokeColor(BORDER_COLOR).lineWidth(0.75).moveTo(45, doc.y).lineTo(pageWidth - 45, doc.y).stroke();
  doc.moveDown(0.5);
}

// Helper: Subsection Title
function addSubTitle(title) {
  ensureSpace(30);
  doc.moveDown(0.4);
  doc.fillColor(GOLD).font('Helvetica-Bold').fontSize(11).text(title, 45);
  doc.moveDown(0.2);
}

// Helper: Body Paragraph
function addParagraph(text) {
  ensureSpace(25);
  doc.fillColor(BODY_TEXT).font('Helvetica').fontSize(9.5).lineGap(2.5).text(text, 45, doc.y, {
    width: contentWidth,
    align: 'justify'
  });
  doc.moveDown(0.4);
}

// Helper: Bullet Point
function addBullet(title, text) {
  ensureSpace(20);
  doc.fillColor(GOLD).font('Helvetica-Bold').fontSize(9).text('• ', 55, doc.y, { continued: true });
  doc.fillColor(DARK).font('Helvetica-Bold').text(`${title}: `, { continued: true });
  doc.fillColor(BODY_TEXT).font('Helvetica').lineGap(2).text(text, { width: contentWidth - 25 });
  doc.moveDown(0.25);
}

// Helper: Callout Box
function addCallout(text, label = 'IMPORTANT') {
  ensureSpace(45);
  const startY = doc.y;
  doc.rect(45, startY, contentWidth, 35).fillAndStroke(GOLD_LIGHT, GOLD_ACCENT);
  doc.fillColor(GOLD).font('Helvetica-Bold').fontSize(8.5).text(`[${label}] `, 55, startY + 8, { continued: true });
  doc.fillColor(DARK).font('Helvetica').fontSize(8.5).text(text, { width: contentWidth - 20 });
  doc.y = startY + 42;
}

// Helper: Code Box
function addCodeBlock(code) {
  const lines = code.split('\n');
  const boxHeight = lines.length * 11 + 14;
  ensureSpace(boxHeight + 10);
  
  const startY = doc.y;
  doc.rect(45, startY, contentWidth, boxHeight).fill(CODE_BG);
  doc.fillColor(CODE_TEXT).font('Courier').fontSize(7.5).lineGap(1.5).text(code, 55, startY + 7, {
    width: contentWidth - 20
  });
  doc.y = startY + boxHeight + 8;
}

// Helper: Table
function addTable(headers, rows, columnWidths) {
  ensureSpace(30 + rows.length * 20);
  let curY = doc.y;
  
  // Header background
  doc.rect(45, curY, contentWidth, 20).fill(DARK);
  
  // Header text
  let curX = 50;
  headers.forEach((h, idx) => {
    doc.fillColor(GOLD_LIGHT).font('Helvetica-Bold').fontSize(8.5).text(h, curX, curY + 5, {
      width: columnWidths[idx] - 5,
      align: 'left'
    });
    curX += columnWidths[idx];
  });
  
  curY += 20;
  
  // Rows
  rows.forEach((row, rIdx) => {
    const rowHeight = 18;
    ensureSpace(rowHeight + 5);
    
    // Alternating fill
    if (rIdx % 2 === 1) {
      doc.rect(45, curY, contentWidth, rowHeight).fill('#F6F6F6');
    }
    
    let x = 50;
    row.forEach((cell, cIdx) => {
      doc.fillColor(BODY_TEXT).font(cIdx === 0 ? 'Helvetica-Bold' : 'Helvetica').fontSize(8).text(cell, x, curY + 4, {
        width: columnWidths[cIdx] - 5,
        align: 'left'
      });
      x += columnWidths[cIdx];
    });
    
    // Bottom border for row
    doc.strokeColor('#EAEAEA').lineWidth(0.5).moveTo(45, curY + rowHeight).lineTo(pageWidth - 45, curY + rowHeight).stroke();
    curY += rowHeight;
  });
  
  doc.y = curY + 8;
}

// ==========================================
// 1. COVER / HEADER BANNER
// ==========================================
if (fs.existsSync(logoPath)) {
  try {
    doc.image(logoPath, (pageWidth - 90) / 2, 45, { width: 90 });
    doc.y = 120;
  } catch (e) {
    doc.y = 55;
  }
} else {
  doc.y = 55;
}

doc.fillColor(GOLD).font('Helvetica-Bold').fontSize(20).text('HR JEWELLERS & SONS', 45, doc.y, {
  align: 'center',
  letterSpacing: 2
});
doc.moveDown(0.2);

doc.fillColor(MUTED).font('Helvetica').fontSize(9).text('TRADITION OF TRUST SINCE 1996 · BIKANER, RAJASTHAN', {
  align: 'center',
  letterSpacing: 1.5
});
doc.moveDown(0.4);

doc.fillColor(DARK).font('Helvetica-Bold').fontSize(13).text('OFFICIAL PROJECT HANDOVER DOCUMENTATION', {
  align: 'center'
});
doc.moveDown(0.6);

// Metadata Box
const metaY = doc.y;
doc.rect(45, metaY, contentWidth, 68).fillAndStroke(GOLD_LIGHT, BORDER_COLOR);

doc.fillColor(DARK).font('Helvetica-Bold').fontSize(8.5).text('Project Title:', 55, metaY + 8);
doc.fillColor(BODY_TEXT).font('Helvetica').text('HR Jewellers & Sons — Luxury Digital Storefront & Vault', 135, metaY + 8);

doc.fillColor(DARK).font('Helvetica-Bold').text('Client / Entity:', 55, metaY + 22);
doc.fillColor(BODY_TEXT).font('Helvetica').text('HR Jewellers & Sons (Bikaner, Rajasthan)', 135, metaY + 22);

doc.fillColor(DARK).font('Helvetica-Bold').text('Version & Release:', 55, metaY + 36);
doc.fillColor(BODY_TEXT).font('Helvetica').text('v1.0.0 Production Release · Completed October 2026', 135, metaY + 36);

doc.fillColor(DARK).font('Helvetica-Bold').text('Core Stack:', 55, metaY + 50);
doc.fillColor(BODY_TEXT).font('Helvetica').text('React 19, Vite 8, Tailwind CSS v4, Firebase Firestore, Vercel Serverless, Razorpay', 135, metaY + 50);

doc.y = metaY + 78;

// ==========================================
// 2. EXECUTIVE SUMMARY
// ==========================================
addSectionTitle('Executive Summary & Scope', '1');
addParagraph(
  'The HR Jewellers & Sons platform is an end-to-end luxury e-commerce web application and enterprise management system designed specifically for traditional and contemporary Indian jewellery retail. The application marries royal Bikaneri heritage aesthetics with modern e-commerce engineering, featuring dynamic live metal rate recalculations, automated BIS-hallmarked GST invoice generation, Razorpay payment processing, an interactive 11+1 Gold Savings Scheme (GRP) portal, and a protected administrative vault for inventory and order management.'
);

// ==========================================
// 3. ARCHITECTURE & TECH STACK
// ==========================================
addSectionTitle('System Architecture & Technology Stack', '2');
addParagraph('The platform is built on a serverless, decoupled architecture ensuring sub-second response times, real-time catalog updates, and zero-maintenance scaling:');

addTable(
  ['Layer / Subsystem', 'Technology', 'Key Responsibilities'],
  [
    ['Frontend Client', 'React 19, Vite 8, Tailwind v4', 'Responsive luxury storefront, animations, catalog filters, audio synth'],
    ['State & Context', 'React Context API', 'Cart persistence, Auth sessions, Live metal rates, Wishlist'],
    ['Database & Auth', 'Firebase Firestore & Auth', 'Realtime NoSQL sync for products, orders, rates, and customer CRM'],
    ['Serverless Backend', 'Vercel Serverless Functions', 'Razorpay checkout API, HMAC signature verification, PDF invoices, Emails'],
    ['Payments Gateway', 'Razorpay Node.js SDK', 'Secure UPI, Credit/Debit cards, Net Banking, and payment webhooks'],
    ['Document Engine', 'PDFKit', 'Server-side automated GST-compliant Tax Invoice generation'],
    ['Email Dispatcher', 'Nodemailer / SMTP / Resend', 'Branded transactional HTML emails with attached PDF invoices'],
    ['Media & CDN', 'Cloudinary & Firebase Storage', 'Optimized WebP images with responsive automated delivery']
  ],
  [110, 150, 245]
);

// ==========================================
// 4. CODEBASE DIRECTORY MAP
// ==========================================
addSectionTitle('Project Structure & Codebase Map', '3');
addParagraph('Key directory structure and module distribution across the repository:');

addCodeBlock(
`HR _Soni/
├── api/                            # Vercel Serverless Functions
│   ├── utils/generate-invoice-pdf.js # PDFKit GST Tax Invoice Generator
│   ├── create-order.js             # Razorpay Order ID initiation
│   ├── verify-payment.js           # HMAC-SHA256 signature verification
│   ├── send-email.js               # Multi-provider email engine with PDF attachments
│   └── download-invoice.js         # Dynamic PDF invoice downloader
├── src/
│   ├── components/                 # Navbar, Header, Footer, CartDrawer, CustomerAccountModal
│   ├── contexts/                   # AuthContext, CartContext, RatesContext, ProductContext
│   ├── pages/                      # Home, Collections, ProductDetail, Savings, Checkout
│   │   └── admin/                  # AdminDashboard, AdminProducts, AdminOrders, GoldRateManagement
│   ├── utils/                      # pricing.js (Metal math), format.js, notifications.js
│   ├── firebase.js                 # Firebase Client SDK initializer
│   └── index.css                   # Tailwind v4 luxury theme design tokens
└── PROJECT_HANDOVER_DOCUMENTATION.md # Full technical specification`
);

// ==========================================
// 5. CORE WORKFLOWS & PRICING FORMULAS
// ==========================================
addSectionTitle('Core Functional Modules & Calculations', '4');

addSubTitle('4.1 Real-Time Pricing Engine (pricing.js)');
addParagraph('All jewellery prices dynamically compute from the live 24K gold rate and 1kg silver rate configured in the admin vault:');
addBullet('Base Metal Cost', 'Net Weight (g) × (Rate per 10g / 10) × Purity Multiplier');
addBullet('Purities Supported', '24K (1.0), 22K (0.9167), 20K (0.8333), 18K (0.75), 14K (0.5833), 9K (0.375)');
addBullet('Silver Calculations', 'Rate per kg / 1000 = Rate per gram. 925 Sterling (0.925) & 999 Fine (1.0)');
addBullet('Total Calculation', 'Subtotal = Metal Value + Making Charges + Stones. Final = Subtotal + 3% GST');

addSubTitle('4.2 11+1 Gold Savings Scheme (GRP)');
addParagraph('Customers enroll in a 11-month fixed installment plan where HR Jewellers & Sons contributes the 12th month as a maturity bonus. Features instant online registration, KYC capture, and account balance monitoring.');

addSubTitle('4.3 Razorpay Payment Lifecycle & Verification');
addParagraph('1. Client invokes POST /api/create-order with calculated cart total in paise.\n2. Razorpay modal processes the transaction.\n3. Server-side HMAC-SHA256 verification in POST /api/verify-payment confirms cryptographic authenticity before writing the order to Firestore.');

addSubTitle('4.4 Automated GST Tax Invoice (generate-invoice-pdf.js)');
addParagraph('Every confirmed order generates an Indian GST-compliant PDF invoice featuring company GSTIN (08AASFH1262R1ZM), HUID hallmark certificates, itemized breakdown (CGST 1.5% + SGST 1.5%), and authorized signature block.');

// ==========================================
// 6. ENVIRONMENT VARIABLES
// ==========================================
addSectionTitle('Environment Variables Reference', '5');
addParagraph('Ensure these environment variables are populated in .env.local and Vercel Project Settings:');

addCodeBlock(
`# Firebase Client
VITE_FIREBASE_API_KEY=AIzaSyDa374dd6f813a482c0a5954b7a1e6a4d7ab4b
VITE_FIREBASE_PROJECT_ID=hr-jewellery
VITE_FIREBASE_STORAGE_BUCKET=hr-jewellery.appspot.com

# Razorpay Payments
VITE_RAZORPAY_KEY_ID=rzp_live_TjSF5XsxRRxyV1
RAZORPAY_KEY_ID=rzp_live_TjSF5XsxRRxyV1
RAZORPAY_KEY_SECRET=AF17RghPWfEa5WDNsMj4QXwc

# Transactional Email (SMTP / Gmail App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=hrjewellerssons@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM="HR Jewellers & Sons <hrjewellerssons@gmail.com>"`
);

// ==========================================
// 7. DATABASE SCHEMAS (FIRESTORE)
// ==========================================
addSectionTitle('Database Schemas (Firestore Collections)', '6');
addTable(
  ['Collection', 'Key Attributes', 'Description'],
  [
    ['products', 'id, name, metal, purity, netWeight, makingChargePerGram, images, stockCount', 'Master jewellery catalog items with specs'],
    ['rates', 'gold24k, gold22k, silver1kg, platinum1g, lastUpdated', 'Single-document store for live market benchmark rates'],
    ['orders', 'id, customerName, customerEmail, items, totalAmount, paymentStatus, orderStatus', 'Order registries, tracking numbers, invoices'],
    ['savings_enrollments', 'customerName, phone, monthlyAmount, totalMaturityValue, branch, status', '11+1 GRP Scheme subscriptions and KYC'],
    ['consultations', 'name, phone, date, time, requestType, status', 'Boutique lounge and bridal trousseau bookings']
  ],
  [100, 220, 185]
);

// ==========================================
// 8. OPERATIONS RUNBOOK
// ==========================================
addSectionTitle('Operations & Administration Runbook', '7');
addBullet('Daily Rate Updates', 'Login to /admin -> Go to Pricing tab -> Enter 24K Gold & 1kg Silver rates -> Click Publish. Changes take effect on the live storefront instantly.');
addBullet('Order Fulfillment', 'Open Orders tab -> Review items & customer contact -> Update status from Processing to Shipped / Ready for Pickup -> Automatic email dispatch triggers.');
addBullet('Catalog Management', 'Open Products tab -> Click "+ Add New Ornament" -> Enter purity, weight, upload high-res images -> Click Save.');

// ==========================================
// 9. SECURITY & BEST PRACTICES
// ==========================================
addSectionTitle('Security & Maintenance Checklist', '8');
addBullet('Server-Side Verification', 'Never accept client-side payment confirmations without running HMAC-SHA256 signature checks.');
addBullet('Credential Safety', 'Keep RAZORPAY_KEY_SECRET and SMTP_PASS restricted to serverless environment variables.');
addBullet('Media Backups', 'Run "node backup-cloudinary-images.js" periodically to maintain a local archive of all catalog imagery.');

// ==========================================
// 10. SIGN-OFF & CONTACT
// ==========================================
addSectionTitle('Sign-Off & Support Escalation', '9');
addParagraph('This handover document certifies that HR Jewellers & Sons digital platform has been fully developed, tested, built, and prepared for production release.');

addTable(
  ['Contact Channel', 'Details'],
  [
    ['Lead Entity', 'HR Jewellers & Sons (Est. 1996, Bikaner, Rajasthan)'],
    ['Showroom Address', 'Station Road, Kote Gate & Tilak Nagar, Bikaner, Rajasthan 334001'],
    ['Customer Concierge', '+91 97838 43978'],
    ['Official Email', 'hrjewellerssons@gmail.com'],
    ['Source Repository', 'https://github.com/ShreeBallabh123/HR_Jewellers-Sons.git']
  ],
  [140, 365]
);

doc.moveDown(1);
addCallout('Platform build verification completed with 0 errors. All assets and serverless functions are ready for live deployment.', 'RELEASE VERIFIED');

// ==========================================
// RUNNING HEADER & FOOTER ON ALL PAGES
// ==========================================
const totalPages = doc.bufferedPageRange().count;
for (let i = 0; i < totalPages; i++) {
  doc.switchToPage(i);
  
  // Header (Pages 2+)
  if (i > 0) {
    doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text(
      'HR JEWELLERS & SONS — PROJECT HANDOVER DOCUMENTATION',
      45,
      25,
      { align: 'left' }
    );
    doc.strokeColor('#D4AF37').lineWidth(0.5).moveTo(45, 36).lineTo(pageWidth - 45, 36).stroke();
  }
  
  // Footer (All Pages)
  doc.strokeColor('#E0D2B4').lineWidth(0.5).moveTo(45, pageHeight - 35).lineTo(pageWidth - 45, pageHeight - 35).stroke();
  doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text(
    'Confidential · HR Jewellers & Sons © 2026',
    45,
    pageHeight - 28,
    { align: 'left' }
  );
  doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text(
    `Page ${i + 1} of ${totalPages}`,
    pageWidth - 120,
    pageHeight - 28,
    { width: 75, align: 'right' }
  );
}

doc.end();

writeStream.on('finish', () => {
  console.log(`Successfully generated Handover PDF at: ${outputPath}`);
});
