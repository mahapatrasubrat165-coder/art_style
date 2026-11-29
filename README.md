# ART STYLE Cloudinary Backend

This is a separate backend for ART STYLE. It does not replace or migrate the existing Art AI backend. Existing Firebase Story publishing remains in the website and continues to use the current Firebase client SDK.

## Render setup

1. Create a **new** Render Web Service from the GitHub repository that contains this folder's `server.js` and `package.json` (or put these files at the repository root if Render's Root Directory is the repository root).
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Runtime: Node 20 or newer.
5. Add these environment variables in Render (never commit secrets to GitHub): `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `FIREBASE_SERVICE_ACCOUNT_JSON`, `FRONTEND_ORIGIN`. Optional: `OWNER_EMAILS` (comma separated), `EXTRA_ALLOWED_ORIGINS`.
6. `FIREBASE_SERVICE_ACCOUNT_JSON` is required for protected owner endpoints. In Firebase Console, create/download a service-account JSON for the same Firebase project used by the website, then paste the complete JSON into this Render environment variable. Keep it private. Do not put it in `index.html` or GitHub.
7. Set `FRONTEND_ORIGIN` to `https://artstyleagency.vercel.app`.
8. After Render deploys, open `/api/health`. It should report `cloudinaryConfigured: true` and `ownerAuthConfigured: true`.

## Frontend connection

In `index.html`, replace `https://YOUR-ART-STYLE-BACKEND.onrender.com` in `window.ART_STYLE_API_BASE` with the exact Render service URL (no trailing slash). This URL is public; it is not a secret.

## Security model

- Owner routes require a Firebase ID token verified by Firebase Admin SDK and an exact email allowlist.
- Cloudinary API Secret is used only on the server.
- The browser receives a short-lived upload signature for the specific video folder and draft tag; video bytes upload directly to Cloudinary, not through Render RAM.
- Public visitors can only list published videos and project links. They cannot upload, publish, update or delete.
- API responses do not expose Cloudinary API Secret or Firebase service-account credentials.
- CORS, Helmet headers, request rate limiting and input validation are enabled.

## Cloudinary folders/tags

- Video folder: `art-style/portfolio`
- Draft tag during upload: `artstyle_portfolio_draft`
- Published tag: `artstyle_portfolio_published`
- Project links JSON is stored as a Cloudinary raw asset: `art-style-data/website-app-links.json`.

## Important

Cloudinary account upload limits and storage quota still apply. This backend does not transcode or AI-edit videos; it stores and serves the uploaded portfolio videos. Existing Firebase Story data is not touched.
