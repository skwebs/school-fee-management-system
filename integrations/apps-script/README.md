# Standalone Apps Script project

Create a new independent Apps Script project at https://script.google.com/. Do not create it from a spreadsheet's Extensions menu and do not bind it to the template or any session workbook.

Copy `Code.gs` into that standalone project. In **Project Settings → Script Properties**, add:

- `SHARED_SECRET`: same high-entropy value configured as the Cloudflare Worker secret `GAS_SHARED_SECRET`.
- `DRIVE_PARENT_FOLDER_ID`: the fixed parent folder ID for all session workbooks.
- `SHEETS_TEMPLATE_ID`: the approved master template spreadsheet ID.

Deploy as a Web app, executing as the project owner. Choose the access setting required for the Worker to reach the deployment; the endpoint is protected by the shared secret in the JSON body. Copy the deployment URL into the Cloudflare Worker secret `GAS_WEB_APP_URL`.

The first endpoint only verifies folder/template access and the required base tabs. It does not create or modify workbooks. Never put secrets in source code, browser variables, or a spreadsheet.
