# ⛵ Yoyo Navega San Blas — Catamaran Charter Website

A full-stack, production-ready catamaran charter booking website for San Blas, Panama. Built with React + Vite, Firebase, Stripe, and PayPal.

---

## 🗂️ Project Structure

```
├── src/
│   ├── components/
│   │   ├── admin/         # Admin dashboard panels
│   │   ├── booking/       # Multi-step booking form steps
│   │   ├── home/          # Home page sections
│   │   ├── layout/        # Navbar, Footer, Layout wrapper
│   │   ├── seo/           # SEOHead component
│   │   └── ui/            # Shared UI (spinner, WhatsApp btn)
│   ├── hooks/             # useAuth, useAvailability, usePricing
│   ├── i18n/              # i18next config + EN/ES translations
│   ├── lib/               # Firebase + Stripe client config
│   ├── pages/             # Route-level page components
│   └── styles/            # Global CSS variables & utilities
├── functions/
│   └── src/               # Firebase Functions
│       ├── booking.js     # Stripe payment, booking creation
│       ├── email.js       # Nodemailer/SendGrid transactional emails
│       ├── ical.js        # iCal feed generation & sync
│       ├── paypal.js      # PayPal order creation & capture
│       ├── scheduled.js   # Hourly iCal auto-sync
│       └── index.js       # Function exports
├── public/
│   ├── sitemap.xml        # SEO sitemap
│   ├── robots.txt
│   └── favicon.svg
├── firebase.json          # Firebase Hosting + Functions config
├── firestore.rules        # Firestore security rules
├── storage.rules          # Storage security rules
└── .env.example           # Environment variable template
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Firebase CLI: `npm install -g firebase-tools`
- A Firebase project with Firestore, Auth, Storage, Functions enabled
- Stripe account
- PayPal Developer account

### 1. Clone & Install

```bash
# Install frontend dependencies
npm install

# Install functions dependencies
cd functions && npm install && cd ..
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_WHATSAPP_NUMBER=50700000000
VITE_OWNER_EMAIL=you@example.com
```

### 3. Set Firebase Project

```bash
# Update .firebaserc with your project ID
firebase use your-project-id
```

### 4. Set Firebase Functions Config (secrets)

```bash
firebase functions:config:set \
  stripe.secret_key="sk_test_..." \
  stripe.webhook_secret="whsec_..." \
  paypal.client_id="..." \
  paypal.secret="..." \
  paypal.mode="sandbox" \
  sendgrid.api_key="SG...." \
  owner.email="you@example.com"
```

### 5. Create Admin User

In Firebase Console → Authentication → Add User:
- Email: your admin email
- Password: strong password

### 6. Run Locally

```bash
# Start frontend dev server
npm run dev

# In another terminal, start Firebase emulators
firebase emulators:start
```

Visit `http://localhost:5173` for the site, `http://localhost:4000` for Firebase Emulator UI.

---

## 🌐 Deploy to Firebase Hosting

```bash
# Build the frontend
npm run build

# Deploy everything (hosting + functions + rules)
firebase deploy

# Or deploy individually:
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
```

Your site will be live at:
- `https://your-project-id.web.app`
- Your custom domain (configure in Firebase Console → Hosting)

### Custom Domain Setup

1. Firebase Console → Hosting → Add Custom Domain
2. Add DNS records (A + TXT verification)
3. Firebase auto-provisions SSL certificate

---

## 💳 Payment Configuration

### Stripe

1. Get publishable key → `.env.local` as `VITE_STRIPE_PUBLISHABLE_KEY`
2. Get secret key → Functions config as `stripe.secret_key`
3. Set up webhook in Stripe Dashboard:
   - URL: `https://your-domain.com/api/stripe-webhook`
   - Events: `payment_intent.succeeded`
4. Copy webhook secret → Functions config as `stripe.webhook_secret`

### PayPal

1. Create app at developer.paypal.com
2. Get Client ID and Secret
3. Set in Functions config: `paypal.client_id`, `paypal.secret`
4. Set `paypal.mode` to `"sandbox"` for testing, `"live"` for production

### Bank Transfer

Edit the bank details in:
- `functions/src/email.js` (in the HTML email template)
- `src/components/booking/BookingStepPayment.jsx` (shown to customer)

---

## 🔄 iCal Sync (Airbnb & GetMyBoat)

### Export your calendar to Airbnb/GetMyBoat

Your iCal feed URL: `https://your-domain.com/api/ical`

Paste this URL in:
- **Airbnb**: Listing → Availability → Export Calendar
- **GetMyBoat**: Listing → Calendar → iCal Import

### Import from Airbnb/GetMyBoat

1. Get the iCal export URL from Airbnb/GetMyBoat
2. Go to `/admin` → iCal Sync → Add External Feed
3. Paste the URL and click "Add Feed"

Dates will sync automatically every hour via Firebase Scheduled Function.
To sync manually: Admin → iCal Sync → "Sync Now"

---

## ✉️ Email Setup

### Option A: SendGrid (Recommended)

1. Create account at sendgrid.com
2. Create an API key with Mail Send permission
3. `firebase functions:config:set sendgrid.api_key="SG.your_key"`

### Option B: SMTP (Gmail, etc.)

```bash
firebase functions:config:set \
  smtp.host="smtp.gmail.com" \
  smtp.port="587" \
  smtp.user="your@gmail.com" \
  smtp.pass="your-app-password"
```

---

## 🔑 Admin Dashboard

Access at: `https://your-domain.com/admin`

Login with the Firebase Auth user you created.

Features:
- **Bookings** — View/filter/update all bookings, see guest details
- **Availability** — Block/unblock dates on a visual calendar
- **Pricing** — Set base rate, per-person add-on, meal package, deposit %
- **iCal Sync** — Manage external calendar feeds, manual sync
- **Reviews** — Add, view, delete guest testimonials
- **Gallery** — Upload/delete photos (stored in Firebase Storage)

---

## 🌍 Bilingual Support (EN/ES)

- Toggle: top-right navbar language switcher
- Translations: `src/i18n/locales/en.json` and `es.json`
- To add a language, add a new locale file and register it in `src/i18n/i18n.js`
- Guest emails are sent in the language selected at booking time (TODO: pass lang to function)

---

## 🔍 SEO Checklist

- [x] Meta title & description per page via `SEOHead` component
- [x] Open Graph + Twitter Card tags
- [x] JSON-LD structured data (TouristAttraction, Product schemas)
- [x] `sitemap.xml` at `/public/sitemap.xml`
- [x] `robots.txt`
- [x] Canonical URLs
- [x] Lazy-loaded images with `alt` attributes
- [x] Core Web Vitals optimized (code splitting, lazy page loading)
- [x] Clean URL structure (`/booking`, `/experiences`, etc.)

Update `public/sitemap.xml` with your actual domain before deploying.

---

## 🔧 Placeholder Values to Replace

Search for these strings and replace with real values:

| Placeholder | Where |
|---|---|
| `[CATAMARAN NAME]` | CatamaranPage.jsx |
| `[CAPTAIN_NAME]` | i18n locales, CatamaranPage.jsx |
| `[WHATSAPP_NUMBER]` | `.env.local` as `VITE_WHATSAPP_NUMBER` |
| `[OWNER_EMAIL]` | `.env.local` as `VITE_OWNER_EMAIL` |
| `[ACCOUNT_NAME]` | BookingStepPayment.jsx, email.js |
| `[ACCOUNT_NUMBER]` | BookingStepPayment.jsx, email.js |
| `[SWIFT_CODE]` | BookingStepPayment.jsx, email.js |
| `your-firebase-project-id` | `.firebaserc` |
| `https://yoyonavegasanblas.com` | sitemap.xml, index.html, seo components |

---

## 📸 Replace Placeholder Images

Current images use Unsplash URLs. Replace with your own photos:

- Hero background: `src/components/home/HeroSection.jsx`
- Catamaran page gallery: `src/pages/CatamaranPage.jsx`
- Experience photos: `src/pages/ExperiencesPage.jsx`
- Captain photo: `src/pages/CatamaranPage.jsx`
- Home highlights: `src/components/home/HighlightsSection.jsx`

Upload your real photos via the Admin → Gallery panel, then update the fallback arrays in the components.

---

## 🛡️ Security

- Firestore rules enforce: public read for gallery/reviews/availability, authenticated write for admin
- Bookings can only be created via Firebase Functions (not direct client writes)
- Stripe webhook validates signatures before processing
- Admin route (`/admin`) requires Firebase Auth
- All secrets stored in Firebase Functions config, never in frontend code

---

## 📄 License

Private — all rights reserved. Built for Yoyo Navega San Blas.
# yoyo-catamaran
