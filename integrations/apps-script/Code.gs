/**
 * Standalone Google Apps Script project.
 * This source must be deployed from an independent Apps Script project,
 * never attached to a spreadsheet.
 *
 * Required Script Properties:
 *   SHARED_SECRET
 *   DRIVE_PARENT_FOLDER_ID
 *   SHEETS_TEMPLATE_ID
 */

const REQUIRED_SHEETS = ["Dashboard", "Settings", "Fee Setup", "Payments", "Bill Log"];

function doPost(event) {
  try {
    const request = JSON.parse(event.postData && event.postData.contents ? event.postData.contents : "{}");
    const properties = PropertiesService.getScriptProperties();
    const expectedSecret = properties.getProperty("SHARED_SECRET");

    if (!expectedSecret || !request.secret || request.secret !== expectedSecret) {
      return output_({ ok: false, error: "Unauthorized." });
    }

    if (request.action !== "workspace.health") {
      return output_({ ok: false, error: "Unsupported action." });
    }

    const folderId = properties.getProperty("DRIVE_PARENT_FOLDER_ID");
    const templateId = properties.getProperty("SHEETS_TEMPLATE_ID");
    if (!folderId || !templateId) {
      return output_({ ok: false, error: "Apps Script configuration is incomplete." });
    }

    const folder = DriveApp.getFolderById(folderId);
    const templateFile = DriveApp.getFileById(templateId);
    const spreadsheet = SpreadsheetApp.openById(templateId);

    if (templateFile.isTrashed() || templateFile.getMimeType() !== MimeType.GOOGLE_SHEETS) {
      return output_({ ok: false, error: "Configured template is not an accessible Google Spreadsheet." });
    }

    const availableSheets = new Set(spreadsheet.getSheets().map(function (sheet) {
      return sheet.getName();
    }));
    const missingSheets = REQUIRED_SHEETS.filter(function (name) {
      return !availableSheets.has(name);
    });

    if (missingSheets.length > 0) {
      return output_({
        ok: false,
        error: "Template is missing required sheets: " + missingSheets.join(", ") + "."
      });
    }

    return output_({
      ok: true,
      status: "connected",
      folderName: folder.getName(),
      templateName: spreadsheet.getName(),
      requiredSheets: REQUIRED_SHEETS
    });
  } catch (error) {
    // Do not return raw Google errors, file IDs, or configuration values to callers.
    console.error("Workspace health check failed: " + String(error));
    return output_({ ok: false, error: "Google Drive or Sheets access failed. Verify the standalone script permissions and configured IDs." });
  }
}

function output_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
