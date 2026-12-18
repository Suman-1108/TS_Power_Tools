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

## Vercel Deployment (Frontend)

- Import `https://github.com/Suman-1108/TS_Power_Tools` in Vercel.
- Root `vercel.json` and `frontend/vercel.json` configure the Vite build (`frontend/dist`) and SPA client-side routing rewrites.
- Set `VITE_API_BASE_URL` in Vercel **Project Settings → Environment Variables** to your deployed Express API base URL (for example `https://your-backend-domain.com/api/v1`).
- Add your Vercel domain (`https://your-project.vercel.app`) to `FRONTEND_URL` in your deployed backend's CORS allowlist.
