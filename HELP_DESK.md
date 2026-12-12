# Help Desk email delivery and troubleshooting

`POST /api/help-desk` is bearer-authenticated and available to active signed-in JAG users of all roles after initial password setup. The recipient is configured **only on the backend** with `HELP_DESK_TO`, which defaults to `xoftics@gmail.com` when unset or empty. Set one complete, existing email address (not just a domain). The browser cannot change the recipient, From address, Reply-To or account identity. No database migration is required.

## Configure the actual mail provider

For Namecheap Private Email, enable SMTP in the mailbox's Connect third-party apps settings and generate an application password. See the [official settings](https://www.namecheap.com/support/knowledgebase/article.aspx/1179/2175/general-private-email-configuration-for-mail-clients-and-mobile-devices/). Use these example backend environment variables, replacing the placeholders with the existing mailbox and application password. If you use another mail provider, use that provider's actual hostname and credentials instead.

```dotenv
SMTP_HOST=mail.privateemail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=YOUR_EXISTING_EMAIL_ADDRESS
SMTP_PASSWORD=YOUR_APPLICATION_PASSWORD
SMTP_FROM_NAME=JAG.Xoftics
HELP_DESK_TO=xoftics@gmail.com
```

`SMTP_FROM` defaults to `SMTP_USER` when not set. If you already have `SMTP_FROM`, ensure it is the authenticated mailbox or an authorized sending address. A provider that uses a non-email SMTP username requires an explicit authorized `SMTP_FROM`. To route requests to a Xoftics business mailbox instead of Gmail, set `HELP_DESK_TO` to the exact existing `@xoftics.com` email address. Do not use `xoftics.com` by itself. Port 587 is also supported with `SMTP_SECURE=false` (STARTTLS is required); port 465 uses implicit TLS. TLS certificates are verified. Do not disable certificate validation. Keep secrets in the backend environment only. Restart the backend after changing its environment variables, or update the backend hosting project's environment and redeploy.

## Test without opening the JAG frontend

Run these commands from the backend folder, on the machine where it actually runs, with the deployed environment loaded:

```sh
npm ci
npm run check:email
npm run check:email -- --send
```

The first diagnostic checks the configured recipient and verifies DNS, TCP, TLS and SMTP authentication. The `--send` flag explicitly sends one real test email with a unique reference. Check the destination Inbox and Spam/Junk and the sending mailbox's bounce messages. Acceptance is not proof of final inbox delivery. For serverless deployment, the same environment and network constraints must be reproduced or the authenticated Help Desk form must be tested after redeploying. A local SMTP check alone does not prove that the hosting platform permits SMTP egress.

| Error code | Action |
|---|---|
| SMTP_CONFIG | Check SMTP host, credentials, encryption and full recipient address. |
| SMTP_AUTH | Confirm the sending mailbox and application password; enable SMTP access. |
| SMTP_NETWORK | Check DNS, network, outbound port 465/587 and hosting firewall. |
| SMTP_TLS | Check the host, port and TLS mode; never bypass certificate checks. |
| SMTP_SENDER | Use an authorized From address. |
| SMTP_RECIPIENT | Check the exact receiving mailbox. |
| SMTP_REJECTED | Check provider sending limits, mail policy and provider logs. |
| SMTP_UNKNOWN | Check the backend diagnostic and provider logs. |

If SMTP accepts a test but it never arrives, check the receiving mailbox's spam/quarantine, mail forwarding, sender bounce messages, and the domain's SPF/DKIM/DMARC configuration with your mail provider. The application cannot inspect a private inbox or guarantee delivery after SMTP acceptance.

## Endpoint behavior

The mailer verifies that SMTP accepted the exact configured recipient before returning HTTP 200 (`status: smtp_accepted`). Invalid mail settings and sending failures return HTTP 424 with a safe, actionable error code. Logs include the support reference and sanitized error classification, not the support content or SMTP credentials. Reply-To remains the signed-in account's email. The message body includes the account name, role, request type, affected area, subject, description and optional record reference. Invitations still use the same SMTP transport settings. Failed Help Desk drafts remain on the device for manual retry; no automatic replay is performed. Identical request IDs coalesce for one hour within a single runtime only. SMTP is not exactly-once, and an ambiguous timeout or restart can result in a duplicate. Per-runtime limits are five requests per account per ten minutes. There is no persistent support-ticket inbox in this release.

`npm test` covers the route, fixed server-side recipient, error handling, transport settings, invitation compatibility and standalone/Vercel integration using mocked SMTP. Actual delivery must be verified with the configured mailbox and hosting network.
