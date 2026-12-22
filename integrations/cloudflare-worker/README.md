# Cloudflare Google bridge

This Worker is a private server-to-server bridge. It accepts requests only from the Next.js server using `NEXT_APP_API_KEY`, then forwards the allow-listed action to the standalone Apps Script web app. It never accepts folder IDs, spreadsheet IDs, ranges, or sheet names from callers.

## Configure

Use Node.js 26 and Wrangler:

```bash
npm install --save-dev wrangler
npx wrangler login
npx wrangler secret put NEXT_APP_API_KEY
npx wrangler secret put GAS_WEB_APP_URL
npx wrangler secret put GAS_SHARED_SECRET
npx wrangler deploy
```

Generate a long random `NEXT_APP_API_KEY` and a different long random `GAS_SHARED_SECRET`. Keep both outside source control. Set the resulting Worker URL and `NEXT_APP_API_KEY` in the Next.js server environment as `GOOGLE_BRIDGE_URL` and `GOOGLE_BRIDGE_API_KEY`.

The Apps Script web app URL and shared secret are Worker secrets, not browser configuration. Restrict the Worker endpoint to POST and the supported action. Add Cloudflare rate limiting before enabling public production traffic.

## Current scope

Only `workspace.health` is implemented. This verifies that the standalone Apps Script can access the configured Drive parent folder and master spreadsheet template. Session creation and financial mutations are deliberately not exposed by this first integration increment.
