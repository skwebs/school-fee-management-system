import { google } from "googleapis";
import { z } from "zod";

const googleEnvironmentSchema = z.object({
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.email(),
  GOOGLE_PRIVATE_KEY: z.string().min(1),
  GOOGLE_DRIVE_PARENT_FOLDER_ID: z.string().min(1),
  GOOGLE_SHEETS_TEMPLATE_ID: z.string().min(1),
});

export type GoogleConnectionCheck =
  | { status: "not_configured"; message: string }
  | { status: "connected"; folderName: string; templateName: string }
  | { status: "error"; message: string };

export async function checkGoogleWorkspaceConnection(): Promise<GoogleConnectionCheck> {
  const parsed = googleEnvironmentSchema.safeParse(process.env);
  if (!parsed.success) {
    return { status: "not_configured", message: "Add all four Google service-account and Drive settings to .env.local." };
  }

  const { GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_DRIVE_PARENT_FOLDER_ID, GOOGLE_SHEETS_TEMPLATE_ID } = parsed.data;

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      },
      scopes: [
        "https://www.googleapis.com/auth/drive",
        "https://www.googleapis.com/auth/spreadsheets",
      ],
    });

    const drive = google.drive({ version: "v3", auth });
    const sheets = google.sheets({ version: "v4", auth });
    const [folderResponse, templateResponse] = await Promise.all([
      drive.files.get({ fileId: GOOGLE_DRIVE_PARENT_FOLDER_ID, fields: "id,name,mimeType,trashed", supportsAllDrives: true }),
      drive.files.get({ fileId: GOOGLE_SHEETS_TEMPLATE_ID, fields: "id,name,mimeType,trashed", supportsAllDrives: true }),
    ]);
    const folder = folderResponse.data;
    const template = templateResponse.data;

    if (folder.trashed || folder.mimeType !== "application/vnd.google-apps.folder") {
      return { status: "error", message: "The configured Drive parent is not an accessible folder." };
    }
    if (template.trashed || template.mimeType !== "application/vnd.google-apps.spreadsheet") {
      return { status: "error", message: "The configured master template is not an accessible Google Spreadsheet." };
    }

    const workbook = await sheets.spreadsheets.get({
      spreadsheetId: GOOGLE_SHEETS_TEMPLATE_ID,
      fields: "spreadsheetId,properties(title),sheets(properties(title,sheetType))",
    });
    const sheetNames = new Set((workbook.data.sheets ?? []).map((sheet) => sheet.properties?.title));
    const requiredSheets = ["Dashboard", "Settings", "Fee Setup", "Payments", "Bill Log"];
    const missingSheets = requiredSheets.filter((name) => !sheetNames.has(name));
    if (missingSheets.length > 0) {
      return { status: "error", message: `Template is accessible, but required sheets are missing: ${missingSheets.join(", ")}.` };
    }

    return {
      status: "connected",
      folderName: folder.name ?? "Configured Drive folder",
      templateName: workbook.data.properties?.title ?? template.name ?? "Master spreadsheet",
    };
  } catch {
    return {
      status: "error",
      message: "Google access failed. Verify the service-account key and share both the Drive folder and template with the service-account email.",
    };
  }
}
