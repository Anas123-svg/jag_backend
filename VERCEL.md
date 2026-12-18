# JAG backend on Vercel

Deploy this backend as its own Vercel project. The root directory must contain `package.json`, `api/jag.js`, `src/` and `vercel.json`. The standalone `npm start` / `npm run dev` server remains available for Docker and local use; do not set either as a Vercel build command. Select the Other framework preset, Node.js 22.x, automatic/default output directory, and `npm ci` as the install command. Leave build command at its default (no custom build needed). Remove conflicting old Vercel routes or project build overrides. Deploy again after changes to production environment variables.

## Vercel project environment variables

Copy existing values from the local backend environment via the dashboard (do not commit `.env`).

- `MONGODB_URI`: existing Atlas connection string, not localhost. `MONGODB_DB`: existing database name (default `jag`).
- `JAG_FRONTEND_URL`: actual deployed frontend HTTPS URL. All origins are permitted; old CORS variables are ignored.
- `JAG_ADMIN_EMAIL`, `JAG_ADMIN_PASSWORD`, `JAG_ADMIN_NAME`: first bootstrap only; use a unique strong password of at least 12 characters. Existing accounts are not reset.
- Copy the working `SMTP_*` values for invitations and Help Desk; set `HELP_DESK_TO` to the exact destination mailbox. Verify outbound SMTP connectivity in the deployed environment.
- Do not copy local DNS overrides to Vercel unless needed. Vercel defaults to one attempt, 8-second selection/connect timeouts, and a maximum pool of five connections per instance. The normal DNS fallback remains available; use a standard Atlas URI if SRV fails. Do not disable certificate verification.
- No Cloudinary keys on backend. Frontend retains `VITE_PUBLIC_CLOUDINARY_UPLOAD_PRESET` and `VITE_PUBLIC_CLOUDINARY_CLOUD_NAME`.

## Verify

1. Open the backend domain `/` for service identification.
2. Open `/api/live` to check the deployed API without touching MongoDB. Confirm `features.projectClients` is `true`. A response with only `{"ok":true}` comes from an older build and does not confirm support for saving project clients.
3. Open `/api/health` for database readiness (initializes database and first admin if required). Expected HTTP 200: `{"ok":true,"database":"mongodb"}`.
4. If HTTP 503, inspect `code` and Vercel runtime logs. CONFIG: verify environment; DNS: Atlas connection string/DNS; TLS/NETWORK: Atlas access list, cluster status and outbound access; AUTH: database user/permissions; BOOTSTRAP: initialization and first admin. If a platform 500 remains, check runtime logs for module loading, build settings or uncaught errors.
5. Set frontend `NEXT_PUBLIC_JAG_API_URL=https://your-backend.vercel.app/api` and redeploy frontend if needed.

Atlas must permit connections from Vercel's outbound network. Default Vercel egress may change; use controlled static egress/IP allowlisting for production if available. Broad IP access is not recommended for sensitive data. Vercel defaults to 4.5 MB request/response payload limits; Cloudinary uploads bypass this but large legacy records or exports can still exceed it. The function is configured for 60 seconds, subject to hosting plan limits. Pool and initialization promise are reused within a warm instance, not globally. Existing in-memory login throttles are per instance; deploy a shared rate limiter or platform WAF before sensitive production use. SMTP delivery and live deployment require verification. Unsigned Cloudinary presets/public image URLs are not suitable for confidential photographs or signatures without additional safeguards.

## Browser connectivity
Use the public production backend domain, not a protected preview deployment. Disable Vercel Deployment Protection for the API deployment (or exempt the production API domain); a preflight-only exception does not unblock actual login requests. JAG bearer authentication remains enabled. Set the frontend build variable NEXT_PUBLIC_JAG_API_URL=https://your-backend.vercel.app/api and redeploy the frontend. /api/live checks routing; /api/health checks database and bootstrap. OPTIONS returns 204 even if the database is unavailable. JAG_FRONTEND_URL is needed for invitation emails, not login.
