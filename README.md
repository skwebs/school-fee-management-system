# School Fee Management System

A reusable, school-agnostic school fee management application. Each school should be configurable without maintaining a separate source-code fork.

## Technology foundation

- Next.js App Router and TypeScript strict mode
- React and Tailwind CSS v4
- Google Sheets as the session-specific financial data store
- Google Drive for academic-session workbook organization
- Server-only Google API access; credentials must never be exposed to browser code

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

Create `.env.local` from `.env.example` when configuring Google integration. Never commit `.env.local` or service-account credentials.

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`. The health endpoint is available at `http://localhost:3000/api/health`.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Architecture rules

- One independent workbook per academic session, created inside the configured Drive parent folder.
- Keep Google Sheets and Drive API calls on the server only.
- Keep school identity and operational settings configurable; do not hardcode one school.
- Preserve the fixed class-sheet monthly mapping and four summary columns defined in the architecture blueprint.
- Treat individual payment transactions as the payment-history source of truth. Reversed records remain retained and excluded from totals.
- Generated monthly tuition and vehicle charges are immutable snapshots.
- Treat multi-step Google Sheets writes as non-atomic. Use idempotency, concurrency coordination, and post-write verification/recovery.
- Keep optional Apps Script code independent from workbook files and application source.
- Do not implement student-image storage until its separately planned upload workflow is approved.

## Branch policy

Implement changes on feature or fix branches. Keep `main` reserved for reviewed, stable releases.

## Current implementation status

The responsive workspace shell and route placeholders are in place. Financial data remains intentionally unavailable until authentication, session registration, and the server-side Google integration are implemented.
