# T.S Power Tools — Frontend Application

Customer website and protected Admin Dashboard for **T.S Power Tools**, built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Hook Form, Zod, and Axios.

## 1. Tech Stack
- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (custom brand tokens: `#073B28`, `#05271D`, `#43B02A`, `#168A3D`, `#C69A48`, `#FFFFFF`, `#F5F8F4`)
- **React Router DOM**
- **Axios** (interceptors for JWT bearer auth & 401 session handling)
- **Framer Motion** (accessible subtle entrance animations)
- **React Hook Form + Zod** (form validation across all customer & admin forms)
- **Lucide React & React Icons**
- **React Hot Toast**

## 2. Setup Instructions

### Prerequisites
- Node.js `>= 20`
- Running Express + MongoDB backend API (default `http://localhost:5000/api/v1`)

### Installation & Run
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Environment Variables (`.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_WHATSAPP_NUMBER=918807165078
```

### Original T.S Power Tools Logo & Assets Structure
- **`public/`** (Static assets served from `/` without filename hashing):
  - `public/images/ts-power-tools-logo.png` — Place your original uploaded **T.S Power Tools** logo here (or upload via **Admin Dashboard → Website Settings**).
  - `public/images/brands/` — Optional static brand logo assets.
  - `public/robots.txt` & `public/site.webmanifest`
- **`src/assets/`** (Vite-bundled assets imported via ES modules, exported through `src/assets/index.ts`):
  - `src/assets/images/`
  - `src/assets/logos/`

Until `ts-power-tools-logo.png` is placed or uploaded, `BrandLogo` renders a clean typographic fallback without broken images.

## 3. Scripts
- `npm run dev` — Start local Vite dev server (`http://localhost:5173`)
- `npm run typecheck` — Run strict TypeScript check
- `npm run build` — Typecheck and create production bundle in `dist/`
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

## 4. Routes Overview
### Customer Website
- `/` — Home (Hero, Company Intro, Featured Categories, Popular Products, Brand Showcase, Services Overview, Why Choose Us, Contact CTA)
- `/about` — About Us (Est. 26 July 2024, Mission, Vision, Product & Service Overview, Company Gallery)
- `/products` — Product Catalogue (Search, Category, Brand, Availability, Sort, Pagination)
- `/products/:slug` — Product Details, Specifications, WhatsApp Enquiry, Online Enquiry Form
- `/services` — Services (Equipment Sales, Spare Parts, Grass Cutting Services, Maintenance, Repair)
- `/gallery` — Photo Gallery with Category Filtering & Lightbox Viewer
- `/contact` — Contact Details, Click-to-Call, Email, WhatsApp, Contact Form, Google Map

### Protected Admin Dashboard (`/admin`)
- `/admin/login` — Admin Sign-In
- `/admin` — Dashboard (Live MongoDB stats & recent enquiries/products)
- `/admin/products` — Products CRUD, Multi-Image Upload, Specs, SEO Metadata
- `/admin/categories` — Categories CRUD, Image Upload, Enable/Disable
- `/admin/brands` — Brands CRUD, Official Logo Upload, Enable/Disable
- `/admin/services` — Services CRUD, Image Upload, Enable/Disable
- `/admin/gallery` — Gallery Upload, Edit, Delete, Category Management
- `/admin/enquiries` — Customer Enquiries, Status (`New`, `Contacted`, `In Progress`, `Completed`) & Internal Notes
- `/admin/contact-info` — Contact & Social Media Management
- `/admin/settings` — Website Settings & Logo Upload
- `/admin/profile` — Admin Profile & Avatar Upload
- `/admin/change-password` — Change Password
