# Virtual Raksha Kavach website

The public website uses React + TypeScript (Vite), with a Node.js + Express API and MongoDB (Mongoose) for enquiry storage.

## Run locally

Install Node.js LTS, PowerShell, and MongoDB Community Server (or use a MongoDB Atlas connection string).

```powershell
cd D:\VRK-web
npm install
Copy-Item .env.example .env
```

Edit `.env` and set `MONGODB_URI` to your local or Atlas database connection. Then start the frontend and API together:

```powershell
npm run dev
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`). The Express API listens on port 5000. The enquiry form is validated, rate limited, and saved to MongoDB. If the API is unavailable, the page offers to open an email draft instead.

## Production build

```powershell
npm run build
npm start
```

The production build is written to `dist/`; the server serves the frontend and API from the same origin. For deployment, set `MONGODB_URI` and `PORT` in the host environment. Do not commit `.env`.

## Project map

- `src/App.tsx` — React page and intro/session integration
- `src/siteMarkup.ts` — existing public website content, preserved during migration
- `src/BrandIntro.ts` — session-only cinematic intro and reduced-motion behavior
- `src/publicWebsite.ts` — navigation, reveals, and enquiry form behavior
- `server/server.ts` — Express API, security headers, and production static hosting
- `server/routes/enquiries.ts`, `server/models/Enquiry.ts` — validated enquiry endpoint and MongoDB model
- `public/virtuallogo.jpeg` — unchanged supplied VRK logo
- `public/privacy-policy.html`, `public/terms-and-conditions.html` — public information pages

The `/login` links still point to the existing portal routes; this project does not replace the admin, customer, or employee portals.
