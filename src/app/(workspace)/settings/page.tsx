import { checkGoogleBridgeHealth } from "@/lib/google-bridge";

export default async function SettingsPage() {
  const connection = await checkGoogleBridgeHealth();
  const configured = connection.status !== "not_configured";
  const connected = connection.status === "connected";

  return (
    <section className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Workspace configuration</p>
          <h1>Settings</h1>
          <p className="page-description">Verify the private connection to the configured Google Drive folder and master workbook.</p>
        </div>
      </div>

      <section className="panel settings-panel">
        <div className="settings-heading">
          <div>
            <h2>Google workspace connection</h2>
            <p>Checks run on the server. Google credentials and bridge secrets are never sent to the browser.</p>
          </div>
          <span className={`config-badge ${connected ? "config-ready" : "config-pending"}`}>
            {connected ? "Connected" : configured ? "Connection failed" : "Setup required"}
          </span>
        </div>

        <div className="integration-list">
          <div className="integration-row">
            <span className="integration-indicator" data-ready={configured} />
            <span>Cloudflare bridge configuration</span>
            <span className="integration-status">{configured ? "Configured" : "Missing"}</span>
          </div>
          <div className="integration-row">
            <span className="integration-indicator" data-ready={connected} />
            <span>Google Drive and Sheets access</span>
            <span className="integration-status">{connected ? "Verified" : "Not verified"}</span>
          </div>
        </div>

        {connection.status === "connected" ? (
          <p className="settings-footnote">
            Drive folder: <strong>{connection.folderName}</strong><br />
            Master template: <strong>{connection.templateName}</strong>
          </p>
        ) : (
          <p className="settings-footnote">{connection.message}</p>
        )}
      </section>

      <section className="panel settings-panel">
        <h2>Session model</h2>
        <p>Each academic session will use an independent workbook created from the approved template inside the fixed Drive parent folder. The application will retain session metadata and lifecycle status without duplicating financial records.</p>
      </section>
    </section>
  );
}
