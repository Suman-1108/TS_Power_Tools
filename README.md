# TS_Power_Tools

Full-stack customer storefront and admin portal for **T.S Power Tools** (`Melpalai, Edikodu, Kanyakumari, Tamil Nadu – 629152`).

## Project Structure

- `frontend/` — React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Hook Form + Zod, Axios
- `Backend/` — Node.js, Express 5, TypeScript, MongoDB Atlas (Mongoose), JWT auth, Zod validation, Multer uploads

## Local Setup

### 1. Backend
```bash
cd Backend
cp .env.example .env
# Set MONGODB_URI, JWT_SECRET, and FRONTEND_URL inside Backend/.env
npm install
npm run seed:admin
npm run seed:brands
npm run seed:products
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
# Optional: set VITE_API_BASE_URL=http://localhost:5000/api/v1
npm run dev
```

## Vercel Deployment (Frontend + Express API)

This repository deploys both the Vite React frontend (`frontend/dist`) and the Express + MongoDB REST API (`api/index.js` → `/api/v1/*`) in a single Vercel project using root `vercel.json`.

1. Import `https://github.com/Suman-1108/TS_Power_Tools` in Vercel and leave **Root Directory** blank (`./`, not `frontend`).
2. In Vercel **Project Settings → Environment Variables**, configure:
   - `MONGODB_URI` = your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `JWT_SECRET` = a strong random secret (16+ characters)
   - Do **not** set `VITE_API_BASE_URL` to `localhost`; the production build automatically calls `/api/v1` on the same Vercel domain.
3. In **MongoDB Atlas → Network Access**, allow `0.0.0.0/0` so Vercel serverless functions can connect to Atlas.
4. Redeploy in Vercel after saving environment variables.
