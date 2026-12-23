# Virtual Raksha Kavach website

The public website uses React + TypeScript (Vite) and a Node.js + Express server. Enquiries are forwarded to the VRK portal API.

## Run locally

Install Node.js LTS, PowerShell, and MongoDB Community Server (or use a MongoDB Atlas connection string).

```powershell
cd D:\VRK-web
npm install
Copy-Item .env.example .env
```

Set `VITE_PORTAL_API_URL` to the portal API origin in `.env.local` or `.env`. For local development, set `PORTAL_API_DEV_TARGET` if the portal API is not listening on `http://127.0.0.1:4000`. Then start the frontend and website server together:

```powershell
npm run dev
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`). The Express server listens on port 5000 and forwards production enquiry requests to the configured portal API through the same origin.

## Production build

```powershell
npm run build
npm start
```

The production build is written to `dist/`; the server serves the frontend and proxies enquiry requests to the portal API. For deployment, set `VITE_PORTAL_API_URL` and `PORT` in the host environment. Do not commit `.env`.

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

## Render enquiry configuration

For a Render **Static Site**, set the build environment variable
`VITE_PORTAL_API_URL` to the public HTTPS origin of the portal API or its
Cloudflare Pages proxy. For the existing portal this is
`https://virtualrakshakavach.pages.dev`. Use no path or trailing API segment.
Build command `npm ci && npm run build`, publish directory `dist`.
Rebuild after changing the variable because Vite embeds it at build time.

On the **portal backend** Render service, add the exact website origin
`https://vrk-web.onrender.com` to the existing comma-separated
`CORS_ORIGINS` value. Keep the existing portal origins. Save and redeploy
the backend. The Pages proxy forwards the browser Origin to the API.
If using a custom website domain, allow that origin too.

Alternatively, run this repository as a Render **Web Service** with build
command `npm ci && npm run build`, start command `npm start`, and
`VITE_PORTAL_API_URL` set to the portal origin. The Express server supports
the same-origin `/api/enquiries` proxy. Also set
`VITE_ENQUIRY_USE_PROXY=true` at build time for this option. The browser then
uses the proxy and no website-origin CORS entry is needed. Render supplies `PORT`.

To verify CORS without creating a real enquiry, run:
```powershell
curl.exe -i -X OPTIONS https://virtualrakshakavach.pages.dev/api/enquiries -H "Origin: https://vrk-web.onrender.com" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type,idempotency-key"
```
Expect a successful response with `Access-Control-Allow-Origin` matching the
website origin. A valid submission must return HTTP 201 and an enquiry ID.
