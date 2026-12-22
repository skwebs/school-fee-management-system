# School Fee Management System

A reusable, school-agnostic school fee management application. Each school should be configurable without maintaining a separate source-code fork.

## Technology foundation

- Next.js App Router and TypeScript strict mode
- React and Tailwind CSS v4
- Google Sheets as the session-specific financial data store
- Google Drive for academic-session workbook organization
- Cloudflare Worker as a private server-to-server bridge
- A standalone Google Apps Script project for narrowly scoped Google Drive/Sheets operations

## Runtime requirements

- Node.js 26
- npm

## Local setup

```bash
nvm install 26
nvm use 26
node --version
npm install
```

Create `.env.local` from `.env.example` and configure the private bridge URL and API key. Never commit `.env.local`.

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`. The health endpoint is available at `http://localhost:3000/api/health`.

## Google integration setup

The selected low-cost deployment design uses a Cloudflare Worker and a separate, standalone Apps Script project. The Apps Script project is not container-bound and is never attached to a spreadsheet.

1. Create and configure the standalone Apps Script project using [integrations/apps-script/README.md](integrations/apps-script/README.md).
2. Deploy the Cloudflare bridge using [integrations/cloudflare-worker/README.md](integrations/cloudflare-worker/README.md).
3. Set `GOOGLE_BRIDGE_URL` and `GOOGLE_BRIDGE_API_KEY` in the Next.js server environment.
4. Configure the fixed Drive parent folder and approved template only in Apps Script Script Properties.

The first integration increment exposes only a read-only workspace health check. It verifies access to the configured folder and template and checks the required base sheets. It does not create or modify workbooks.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Architecture rules

- One independent workbook per academic session, created inside the configured fixed Drive parent folder.
- Browser code never calls Google Sheets, Google Drive, Apps Script, or the bridge directly.
- Keep bridge credentials and Google configuration server-side.
- Keep school identity and operational settings configurable; do not hardcode one school.
- Preserve the fixed class-sheet monthly mapping and four summary columns defined in the architecture blueprint.
- Treat individual payment transactions as the payment-history source of truth. Reversed records remain retained and excluded from totals.
- Generated monthly tuition and vehicle charges are immutable snapshots.
- Treat multi-step Google Sheets writes as non-atomic. Use idempotency, Apps Script LockService where appropriate, and post-write verification/recovery.
- Do not duplicate financial business rules between Next.js and Apps Script.
- Do not implement student-image storage until its separately planned upload workflow is approved.

## Cost and service limits

This design targets operation within current free tiers and quotas. It is not a contractual guarantee of permanent free service; provider limits and policies can change. Monitor Google Apps Script quotas, Drive storage, and Cloudflare Worker usage.

## Branch policy

Implement changes on feature or fix branches. Keep `main` reserved for reviewed, stable releases.

## Current implementation status

The responsive workspace shell and route placeholders are in place. This branch adds the private Google bridge and standalone Apps Script health check. Authentication, session registration, workbook creation, and financial operations remain future increments and must not be enabled before server-side authentication and integrity controls are implemented.
