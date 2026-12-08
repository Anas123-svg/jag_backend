# JAG API deployment

The API and Next.js frontend remain separate. Keep the existing Atlas URI and database name; make a database backup before upgrading. No manual data reset or new database is required. The API runs idempotent indexes and workspace migrations on startup, or use `npm run migrate` separately. This command can modify the workspace as part of its migrations, so use the intended database only.

## Local Windows fix
1. In Atlas, verify the cluster is active, add your current public IP in Security > Network Access (IP access list), and verify database user permissions. Add the deployment server's outbound public IP separately. Do not open access to the entire internet by default.
2. Use Atlas Connect > Drivers to copy the URI into your existing `.env`. Percent-encode special characters in URI credentials. Do not share the URI. If DNS alone fails, optionally use `MONGODB_DNS_SERVERS=8.8.8.8,1.1.1.1` or the generated standard non-SRV URI. Try `MONGODB_IP_FAMILY=4` only if IPv6 routing causes problems.
3. Run `npm ci`, `npm run check:mongo`, `npm run dev`. PowerShell can test a node independently with `Test-NetConnection <atlas-node-hostname> -Port 27017`. If TCP succeeds but TLS fails, verify Atlas access restrictions, VPN/firewall/TLS inspection, or try a trusted different network. Keep TLS verification enabled. The app's new retry mechanism is not a fix for access-list or firewall restrictions.

## Production (Node service)
- Node.js 22, `npm ci --omit=dev` as build command, `npm start` as start command. No frontend build is required for this API.
- Set `NODE_ENV=production`, `HOST=0.0.0.0` (or omit), `PORT` to the provider's assigned port (default 4000), `MONGODB_URI`, `MONGODB_DB`, `JAG_FRONTEND_URL=https://your-frontend.example.com`, `JAG_CORS_ORIGINS=https://your-frontend.example.com` (optional, defaults to frontend origin), and SMTP variables from `.env.example`. Store credentials in hosting secrets. Set bootstrap email and strong unique 12+ character password only if no admin exists. Rotate any weak existing administrator password manually after signing in; the bootstrap does not reset an existing admin.
- Use TLS on the reverse proxy/load balancer and configure it to permit requests up to 24 MiB, allow the configured 180-second request timeout, and forward Authorization headers. Use an Atlas replica set or sharded cluster with transaction support. Use a database user with readWrite on the application database, not a cluster administrator. Allow outbound TCP 27017 and SMTP port 465 (or configured SMTP port).
- Health check: `GET /api/health` returns 200 when DB ping succeeds and 503 when unavailable; `/api/live` is a process health endpoint. Allow roughly 90 seconds for initial startup/retry/migrations; larger databases can require longer. Stop via SIGTERM. Run one API instance initially (login rate limits are in memory and workspace writes share a revision lock). Set restart policy on the host. Place API near Atlas region. Enable Atlas backups and application monitoring.
- Set frontend `NEXT_PUBLIC_JAG_API_URL=https://your-api.example.com/api` at build time, rebuild/redeploy the companion frontend and use HTTPS. Existing pending invites issued with the previous shared password must be resent. New invitations use random passwords and no activation code. The updated frontend requires the temporary password when completing onboarding after a reload.
- CORS defaults to a single origin in production for safety; if deliberately needed, `JAG_CORS_ORIGINS=*` enables all origins without credentialed cookies. Auth remains bearer based.

## Docker alternative
`docker build -t jag-api .`

`docker run -d --name jag-api --restart unless-stopped --env-file .env.production -p 127.0.0.1:4000:4000 jag-api`

Use the same production env settings; omit HOST or set `0.0.0.0`, set PORT=4000 for this mapping, and terminate HTTPS at a reverse proxy. `.env.production` is ignored by the Docker build and must never be committed. `compose.yaml` remains **local MongoDB development only**, not a production database configuration.

## Verification and known limits
`npm test` runs seven dependency-free tests for connection configuration/classification/retries, HTTP health/CORS and invitation onboarding. `npm run test:mongo` is an alias for the read-only live connection diagnostic; it is not a full database CRUD regression suite. The source ZIP lacked historical tests. All seven new tests and JS syntax checks passed. Registry DNS was unavailable in the preparation environment, so package installation, live Atlas/SMTP, Docker build, and deployment were not verified. Dependencies remain pinned in the existing lockfile; run `npm audit --omit=dev` and apply supported driver/security updates in your environment before public release. The app is prepared for hosting, not certified for sensitive hospital production: project-level access controls, shared rate limiting, audit logging, backup/restore validation, evidence storage and operational security reviews remain necessary.

## Cloudinary media
See [CLOUDINARY.md](CLOUDINARY.md) for unsigned direct uploads, configuration, migration behavior and privacy limitations.

## Repeated Atlas SRV/TXT DNS errors
The startup, migration, import and `npm run check:mongo` paths share the same connection code. On a DNS failure from a public Atlas SRV URI, the backend tries configured DNS, Cloudflare, Google, and Google DNS-over-HTTPS (HTTPS port 443) to retrieve SRV and TXT records. Only DNS hostnames are sent to the resolvers; credentials never leave the MongoDB connection flow. It converts validated targets and DNS options to a TLS-enabled standard URI in memory. No `.env` rewrite or cluster-specific hardcoding occurs. Standard URI connections still require ordinary DNS A/AAAA and TCP 27017. Public resolver fallback can be disabled with `MONGODB_PUBLIC_DNS_FALLBACK=false` and HTTPS DNS independently with `MONGODB_DOH_FALLBACK=false`. Private/custom SRV deployments should use their own DNS or the Atlas-provided standard URI. The standard seed list is rebuilt on startup; there is no ongoing SRV polling on this connection path.

The preferred persistent fix is Atlas > Connect > Drivers > turn off SRV Connection String and copy the generated standard `mongodb://` URI into `MONGODB_URI` (keep `tls=true` or `ssl=true`), or set `MONGODB_STANDARD_URI` to that URI while retaining the original SRV URI. Keep the same database name, percent-encoded credentials and all Atlas query options. A configured standard URI takes priority. The diagnostic uses the actual driver and reports connection category rather than separately probing every host. If TLS errors recur, check Atlas Network Access and outbound port 27017; DNS changes cannot fix Atlas access restrictions. Never disable TLS verification.

## Vercel deployment

For the serverless deployment, use [VERCEL.md](VERCEL.md) instead of the standalone process configuration above.
