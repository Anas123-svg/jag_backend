# JAG standalone Node.js API

Independent backend service. No Next.js, frontend files, sibling directory, or compiled frontend is required. Node.js 22.16+ and MongoDB replica set/Atlas are required. Default port: 4000. The API is the authoritative source for projects, buildings, assets, TMV/AHU/FCU templates, inspections, schedules, team directory and workspace settings.

## Local setup (PowerShell)

From the extracted backend directory:

```powershell
npm install
# Only create .env if you do not already have one.
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Edit .env with your Atlas URI, administrator details and SMTP settings.
npm run dev
```

The compose file is a local-only single-node MongoDB replica set on 127.0.0.1:27017. Alternatively use an existing authenticated replica set or Atlas by setting `MONGODB_URI` in `.env`; skip Docker. Transactions are required; standalone non-replica-set MongoDB is not supported. Do not delete the existing MongoDB volume when upgrading. Preserve the old URI/database name to keep records. If moving the Docker Compose directory, use the previous compose project name (`docker compose -p OLD_PROJECT_NAME up -d --wait`) or migrate the database; otherwise Docker may create a new named volume.

```powershell
Invoke-RestMethod http://localhost:4000/api/health
# Protected workspace operations now require a bearer token from /api/auth/login.
```

For an existing workspace, run `npm run dev:existing` in the backend directory with `HOST=127.0.0.1` and `PORT=4000`. This skips database setup, migrations and account creation at startup. User saves still go to the database configured in the backend's `.env`.

For local frontend development, put `NEXT_PUBLIC_JAG_API_URL=http://127.0.0.1:4000/api` in the frontend's `.env.development.local` and run `npm run dev` there. This overrides the hosted API URL for the development server only. Check `http://127.0.0.1:4000/api/live` for `features.projectClients` before testing **Save clients**.

Initial startup seeds GOSH buildings and TMV PPM, AHU PPM, AHU Checklist and FCU templates only where needed. Existing record IDs and inspection snapshots are preserved by migrations. MongoDB collections: projects, buildings, assets, templates, inspections, schedules, members, workspace_meta.

### GOSH monthly TMV workbooks

On startup, the version 2 import matches each of the 12 building tabs in `JAG GOSH Nov TT2026.xlsx` to its registered reference. It updates the read-only version 1 templates, restores missing entries and keeps inspection snapshots and original Excel row numbers. New GOSH TMV inspections use the worksheet for their selected building. The shared register still supports non-TMV locations.

The migration archives empty duplicate building aliases only when there are no linked assets, inspections, appointments or templates. The removed buildings remain available for review. Sync pending offline records before upgrading so older template versions can finish uploading.

## Atlas connection troubleshooting (updated)

Run `npm ci`, then `npm run check:mongo` from the backend directory with the existing `.env`. The diagnostic resolves SRV records, tests TCP and TLS to Atlas nodes, then attempts an authenticated MongoDB ping and checks replica-set support. It does not modify records or print the URI/password. TLS alert 80 can be caused by Atlas IP access rules or network interception; verify the cluster is active and the current public IP and deployment egress IP are in Atlas Network Access. Allow outbound TCP 27017. Try a different trusted network if needed. For SRV DNS failures only, set `MONGODB_DNS_SERVERS=8.8.8.8,1.1.1.1` (when reachable), or use the Atlas-generated standard URI. System DNS is the default. The new startup retries transient connection failures with bounded backoff, and exits nonzero if unavailable. Never disable certificate verification.

## Emailing inspection reports

Administrators and managers can save client names and email addresses in a project's **Clients** panel. These contacts have no login or invitation. Administrators, managers and engineers can open **Reports**, choose the envelope on an inspection, select recipients, and send a full PDF or selected sections. The feature uses the existing SMTP settings and requires a connection. Deploy the frontend and backend together.

On the inspection form, **Send report** beside **Download PDF** saves any edits with the current status. Under **Recipients**, select any combination of saved project clients and one manually entered contact. Manual entry works even when the project has no saved clients. The project contact list stays unchanged. Confirm with **Send PDF**.

The browser prepares the attachment from the inspection snapshot. The authenticated `POST /api/report-email` handler checks the inspection version and project, verifies the selected addresses against the project and validates any one-time contact. Each client receives an individual email. A successful response means SMTP acceptance. The sender can review any unconfirmed recipients separately. Emails are never queued for offline replay.

The API accepts PDFs up to 17 MiB within its 24 MiB JSON request limit. Hosting and mail providers may impose smaller limits. The email renderer compresses large photos and keeps all selected evidence. For oversized reports, select fewer sections or photos.

## Teams, authentication and email

The previous demo identity is upgraded to a real administrator, preserving its user ID for historical project and inspection associations. On first startup, set `JAG_ADMIN_EMAIL` to your actual admin email, `JAG_ADMIN_PASSWORD` to any non-empty password up to 128 characters (a strong unique password is strongly recommended), and optionally `JAG_ADMIN_NAME`. These variables do not reset an existing admin password. Admin bootstrap accepts short, numeric, alphabetic and shared invitation passwords, but logs a warning for known weak choices. Team password setup and subsequent password changes still require a new 8–128 character password distinct from the invitation password. If startup reports a missing variable, check that `.env` exists in the backend root (not `.env.example` or `.env.txt`) and quote values containing `#` or significant whitespace. The old `JAG_HTTP_USER` / `JAG_HTTP_PASSWORD` settings are ignored by the live server. Update both frontend and backend together.

Set `JAG_FRONTEND_URL` to the deployed frontend URL (or `http://localhost:3017` locally). Configure SMTP using `.env.example`; `SMTP_FROM` defaults to the authenticated mailbox if omitted. Port 465 uses implicit TLS; the mailer validates TLS certificates. Never commit the actual SMTP password. Rotate exposed credentials before deployment. Mail is sent by the backend using Nodemailer. No SMTP credentials are sent to the browser.

In Team, administrators can invite engineers, managers and viewers. The server emails a personal link and the temporary password `11223344`. The recipient must open the link and sign in with their invited email and temporary password within seven days. The first successful sign-in consumes the link and grants only password setup access. Confirm a nonempty password and sign in again. A long, unique password is recommended because all team invitations share the temporary password. Older individual temporary passwords work until expiry or resend.

If delivery or setup fails, use Resend invitation. This replaces the link and revokes earlier setup sessions. Completed accounts cannot be reset through invitations.

Use Suspend access for a temporary hold. It ends existing sessions and reserves the email until you restore access or remove the member. Remove member permanently deletes the membership and login, including sessions and invitation credentials. It unassigns projects and appointments and preserves the inspector's name on existing reports. Reusing the email creates a new account with a new invitation. For accounts removed under the previous policy, the next invitation cleans up the old account for that address in the same transaction.

Roles are workspace-wide, not per project: administrators manage all modules and accounts; managers manage projects, buildings, assets, schedules and inspections; engineers create/update inspections and start scheduled inspections; viewers read only. All active roles can read workspace records. Server checks role for each protected operation. User credentials and hashed session tokens are stored privately in workspace metadata, excluded from workspace exports. Passwords use salted scrypt; sessions expire after 24 hours and are revoked on logout, password change or suspension. Login has basic in-process rate limiting; use a shared rate limiter at the reverse proxy for scaled production. Auth state is persisted across restarts in MongoDB. Browser backups intentionally exclude auth records and do not restore credentials.

## Independent production deployment

Set `HOST=0.0.0.0`, `PORT=4000` (or hosting platform port), `NODE_ENV=production`, MongoDB URI/database, admin bootstrap and SMTP settings. Run `npm ci --omit=dev` and `npm start`. No frontend build required. Put both independent services behind HTTPS. All browser origins are allowed in every environment; legacy CORS variables are ignored. Bearer authentication omits cookies. The legacy Basic-auth factory is used only in regression tests; the production entrypoint always enables individual authentication. CORS is not authentication. Limit origins and implement project-level permissions, central rate limiting, audit logging and recovery policies before treating this as a production hospital security system. Requests to `/` return 404 because this is an API-only service. Use `/api/live` for process liveness and `/api/health` for database readiness.

## API contract

`GET /api/health`: public database connectivity status. `POST /api/auth/login` accepts email and password and returns a token and profile. For new invitations, the frontend also sends the personal link token as `invitationToken` in the request body. `GET /api/auth/me`, `POST /api/auth/change-password` (currentPassword, newPassword), and `POST /api/auth/logout` require `Authorization: Bearer <token>`. Pending accounts can only access these auth endpoints. `POST /api/v1/workspace/<operation>` accepts `{"args":[...]}`. Workspace slug is `jag`. See `src/http.mjs` for the full operation allowlist, accepted fields and argument rules. The service owns IDs, snapshots, scores and versions. Versioned inspection/template updates require `expectedVersion` and stale writes return HTTP 409. CORS preflight is supported for all origins without authentication or database initialization on Vercel. HTTP requests are capped at 24 MiB and individual MongoDB documents at 15 MiB (including photos/signatures). No separate object storage or server PDF renderer is included. PDFs are rendered in the frontend.

## Import existing browser backup

On the original frontend origin export the old records from Settings → Export previous browser data, or use an existing JSON backup. Set `MONGODB_DB` to a fresh database name, start MongoDB but do not start the API until after import:

```powershell
npm run import:browser -- "C:\path\to\jag-demo-backup.json"
npm start
```

The import is atomic and refuses to overwrite initialized databases. This is not a merge or offline synchronization mechanism. Use database backups as well as app exports.

## Tests


## Projects and GOSH estate register (version 1)

Start normally (`npm run dev` or `npm start`). `store.initialize()` migrates an existing database in a MongoDB transaction. No manual reseed or database reset is required. The `goshEstateSeedVersion` metadata marker prevents overwriting edits or restoring removed buildings on subsequent starts. The existing 12 workbook IDs are retained; 6 further records are seeded (15 active and 3 removed/reference records in a fresh database). Existing inspections, schedules, assets, team accounts and templates are preserved. Back up Atlas before upgrading.

Project create/update accepts client/contractor, description, full address components, website, site contact details, access and safety notes, project manager, dates and optional coordinates. Reference uniqueness, date order, coordinate validity and active manager roles are checked. Updates support `expectedUpdatedAt` for stale-edit protection.

`POST /api/v1/workspace/setBuildingArchived` with `{"args":["jag","PROJECT_ID","BUILDING_ID",true,"UPDATED_AT"]}` removes a building from the active register; false restores it. The final timestamp is optional. Admin/manager only. A removal is a reversible archive, not a cascade deletion; unstarted scheduled inspections must be removed or reassigned first. Historical inspection links remain readable and new inspection/schedule creation rejects archived buildings. `projects` returns both `buildings` and `archivedBuildings` while `buildings` returns active records only.

Public GOSH sources are recorded in project/building records, including current NHS navigation/contact information, completed redevelopment information, 2020 site map and 2018 map for Ormond House. The Italian Building is retained under its workbook name (now Sight and Sound Centre). Mittal Children's Medical Centre is the umbrella name for MSCB and PICB, not an additional duplicate building. The Frontage Building, Children's Cancer Centre development and unverified Ormond House are reference-only by default. The other legacy locations require JAG review where noted. This is a provisional project register, not an exhaustive or verified contract estate/asset inventory; verify actual scope, floors, asset counts, internal contractor access and contact information with JAG. No fabricated floor counts, contact names or inspection history are seeded.

## Performance update

Deploy alongside the matching performance frontend. Existing `MONGODB_URI`, `MONGODB_DB`, SMTP and authentication settings are unchanged. Existing data is preserved. Indexes (`register_order`, `project_buildings`, `building_assets`, `member_user`, `schedule_inspection`) are created idempotently on startup; the Atlas database user needs permission to create indexes on `jag` (the usual database-scoped readWrite role). Back up production before updating and deploy during a maintenance window if the database is large.

- Reuse a single pooled MongoDB client (up to 30 connections). Authentication reads and writes only membership and workspace metadata; it never loads inspection evidence.
- Scoped reads use indexed project/building/record lookups. Inspection create uses append-only insertion, update reads only the record and linked data, and deletion touches the record and linked schedules. The existing transactional revision lock and record version conflict checks remain intact. Scoped writes do not delete omitted records.
- `POST /api/v1/workspace/inspectionOverview` (args `["jag"]`) returns compact inspection rows and corrective actions together. The Mongo aggregation projects out full form snapshots, unrelated answers and TMV cell data. Full `inspections`, `getInspection` and backup routes remain compatible.
- `POST /api/v1/workspace/templateCatalog` returns template metadata/counts without the actual workbook rows or document snapshots; `getTemplate` supplies complete documents. Large JSON workspace responses use gzip if requested; preflights can be cached for 10 minutes. Auth responses remain uncompressed and private/no-store.
- Synthetic test (one inspection, 500,000-character example photo): old list JSON 531,665 bytes; overview 1,353 bytes. Stock template list 1,048,371 bytes; catalog 6,287 bytes. Uncompressed JSON sizes, not live network timing.


### Inspection scheduler
The existing schedule RPCs support template selection, notes, optimistic rescheduling and linked inspection completion. New schedule location/date and assignee/date indexes are initialized on startup. Existing records are preserved; no manual migration is required. The frontend sends UTC instants converted from UK-local time. The supplied archive did not contain schedule regression tests; run your original schedule suite separately. Live MongoDB index performance is not benchmarked.

Appointments can now be created with only a title and date/time; project, building and template may be null. `startScheduledInspection` accepts an optional fourth argument `{projectId, buildingId}` alongside the selected template ID. Starting still requires a valid project and building, and existing schedule links cannot be silently overridden. Startup migration leaves deliberately unspecified appointment locations null. Deploy both updated servers together.

## Vercel deployment

See [VERCEL.md](VERCEL.md) for the serverless entry point, configuration, and verification steps.

## Offline PWA synchronization (December 2026)

Deploy this backend before the offline-enabled frontend. Startup creates the `offline_mutation_receipts` collection and a 90-day TTL index without deleting existing data. Stable device-generated IDs and per-account mutation receipts support safe retries, with the receipt committed in the same MongoDB transaction as the operation. Existing validation, permissions, optimistic versions and timestamps remain enforced. Embedded evidence is uploaded to Cloudinary by the frontend before sending the record. Use the original MongoDB URI/name and credentials; no reset or reseed is required. See the frontend `docs/OFFLINE-PWA.md` for the tablet acceptance procedure. Run `npm test` for backend unit tests.

## Help Desk

See [HELP_DESK.md](HELP_DESK.md) for recipient configuration (`HELP_DESK_TO`), SMTP settings and `npm run check:email -- --send` to test real delivery.

### Offline replay integration check

`node --test tests/offline-sync-http.test.mjs` exercises HTTP request validation, an inspector's offline create/update replay, idempotency, version protection and dashboard retrieval under a separate administrator account using an in-memory store. The production MongoDB and Cloudinary configuration remains unchanged.
