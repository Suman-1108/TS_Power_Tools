# T.S Power Tools — REST API Backend

Production-ready REST API backend for **T.S Power Tools** built with **Node.js, Express, TypeScript, MongoDB Atlas (Mongoose ODM), JWT, bcrypt, Zod, Multer, Helmet, CORS, Rate Limiting, and Nodemailer**.

---

## 1. Setup & Local Development

### Prerequisites
- Node.js `>= 20`
- A **MongoDB Atlas** cluster (database name: `ts_power_tools`)

### Installation
```bash
cd Backend
npm install
cp .env.example .env
```
Edit `.env` and fill in your **MongoDB Atlas** `MONGODB_URI`, a strong `JWT_SECRET`, and `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` for initial admin seeding.

### Seed Database
1. Seed initial brands (`Kisan Kraft`, `Husqvarna`, `NIKKO`, `STIHL`, `EMAS`, `G45`), 10 product categories, 5 services, gallery categories, and default settings:
   ```bash
   npm run seed:brands
   ```
2. Create the initial super admin account (reads `SEED_ADMIN_*` from `.env` or prompts interactively):
   ```bash
   npm run seed:admin
   ```

### Start Development Server
```bash
npm run dev
```
API runs at `http://localhost:5000/api/v1` and pairs directly with the React frontend (`http://localhost:5173`).

---

## 2. MongoDB Collections (`ts_power_tools`)
- `admins` — Admin users (`name`, `email`, `password` bcrypt-hashed, `role`, `isActive`, `lastLogin`)
- `products` — Machinery catalog (`name`, `slug`, `category` ObjectId ref, `brand` ObjectId ref, `modelNumber`, `specifications`, `images`, `featuredImage`, `isFeatured`, `isAvailable`, `availabilityStatus`, `status`, SEO fields)
- `categories` — Product categories (`name`, `slug`, `description`, `image`, `status`)
- `brands` — Equipment brands (`name`, `slug`, `description`, `logo`, `status`)
- `services` — Workshop & field services (`title`, `slug`, `shortDescription`, `description`, `highlights`, `image`, `status`)
- `enquiries` — Customer enquiries (`customerName`, `phone`, `email`, `enquiryType`, `product`, `service`, `message`, `status`, `adminNotes`)
- `galleries` & `gallery_categories` — Gallery photos & categories
- `settings` — Business contact, social links, mission/vision, hero copy, GSTIN, and uploaded logo

---

## 3. API Endpoints Reference

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/login` | Public (Rate-limited) | Admin login, returns JWT + profile |
| POST | `/api/v1/auth/logout` | Public | Client logout helper |
| GET | `/api/v1/auth/me` | Protected | Current admin profile |
| POST | `/api/v1/auth/change-password` | Protected | Change admin password |

### Public Website Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/health` | API health check |
| GET | `/api/v1/products` | Paginated active products with category, brand, availability & search filters |
| GET | `/api/v1/products/featured` | Featured active products |
| GET | `/api/v1/products/search` | Full search across name, model, and description |
| GET | `/api/v1/products/:slug` | Single product detail by slug or ObjectId |
| GET | `/api/v1/categories` | Active categories with product counts |
| GET | `/api/v1/categories/:slug` | Single category by slug |
| GET | `/api/v1/brands` | Active brands with product counts |
| GET | `/api/v1/brands/:slug` | Single brand by slug |
| GET | `/api/v1/services` | Active services |
| GET | `/api/v1/services/:slug` | Single service by slug |
| POST | `/api/v1/enquiries` | Submit customer enquiry (validated, rate-limited, honeypot-protected) |
| GET | `/api/v1/gallery` | Gallery photos with optional category filter |
| GET | `/api/v1/gallery/categories` | Gallery categories |
| GET | `/api/v1/settings` | Public website settings |
| GET | `/api/v1/contact-info` | Public contact & social media details |

### Protected Admin Endpoints (`Authorization: Bearer <token>`)
- **Dashboard**: `GET /api/v1/admin/dashboard`
- **Profile**: `GET /api/v1/admin/profile`, `PUT /api/v1/admin/profile`, `PUT /api/v1/admin/profile/avatar`, `PUT /api/v1/admin/change-password`
- **Products**: `GET /api/v1/admin/products`, `POST /api/v1/admin/products`, `PUT /api/v1/admin/products/:id`, `DELETE /api/v1/admin/products/:id`, `DELETE /api/v1/admin/products/:id/images/:imageId`
- **Categories**: `GET /api/v1/admin/categories`, `POST /api/v1/admin/categories`, `PUT /api/v1/admin/categories/:id`, `PATCH /api/v1/admin/categories/:id/status`, `DELETE /api/v1/admin/categories/:id` (blocks deletion if assigned to products unless `?reassignTo=<categoryId>` is provided)
- **Brands**: `GET /api/v1/admin/brands`, `POST /api/v1/admin/brands`, `PUT /api/v1/admin/brands/:id`, `PATCH /api/v1/admin/brands/:id/status`, `DELETE /api/v1/admin/brands/:id`
- **Services**: `GET /api/v1/admin/services`, `POST /api/v1/admin/services`, `PUT /api/v1/admin/services/:id`, `PATCH /api/v1/admin/services/:id/status`, `DELETE /api/v1/admin/services/:id`
- **Enquiries**: `GET /api/v1/admin/enquiries`, `GET /api/v1/admin/enquiries/:id`, `PUT /api/v1/admin/enquiries/:id`, `PUT /api/v1/admin/enquiries/:id/status`, `PUT /api/v1/admin/enquiries/:id/notes`, `DELETE /api/v1/admin/enquiries/:id`
- **Gallery**: `POST /api/v1/admin/gallery/categories`, `DELETE /api/v1/admin/gallery/categories/:id`, `POST /api/v1/admin/gallery`, `PUT /api/v1/admin/gallery/:id`, `DELETE /api/v1/admin/gallery/:id`
- **Settings**: `PUT /api/v1/admin/settings`, `PUT /api/v1/admin/contact-info`

Import [docs/T.S_Power_Tools.postman_collection.json](./docs/T.S_Power_Tools.postman_collection.json) into Postman to test every endpoint.

---

## 4. Testing

Automated integration tests use **Vitest + Supertest + `mongodb-memory-server`** (no external Atlas cluster required to run the test suite):
```bash
npm test
```

---

## 5. Production Deployment Guide

1. **MongoDB Atlas**:
   - Create an M0/M10+ cluster on MongoDB Atlas.
   - Restrict IP Access List to your backend host/VPC IPs.
   - Create a dedicated DB user with `readWrite` role on `ts_power_tools`.
2. **Environment Variables**:
   - Set `NODE_ENV=production`
   - Set `MONGODB_URI=mongodb+srv://...`
   - Generate a high-entropy `JWT_SECRET` (`openssl rand -hex 32`)
   - Set `FRONTEND_URL=https://your-production-domain.com`
   - Configure `SMTP_*` variables for enquiry email notifications.
   - For multi-instance cloud hosting (Render / Railway / AWS ECS), configure `STORAGE_PROVIDER=cloud` + `CDN_BASE_URL` or attach a persistent volume to `UPLOAD_DIR`.
3. **Build & Run**:
   ```bash
   npm run build
   npm start
   ```
4. **Reverse Proxy**: Place behind Nginx/Cloudflare with HTTPS enforced.
