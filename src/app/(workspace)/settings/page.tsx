import { checkGoogleWorkspaceConnection } from "@/lib/google-workspace";

const integrations = [
  { label: "Service account email", configured: Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL) },
  { label: "Service account private key", configured: Boolean(process.env.GOOGLE_PRIVATE_KEY) },
  { label: "Drive parent folder ID", configured: Boolean(process.env.GOOGLE_DRIVE_PARENT_FOLDER_ID) },
  { label: "Master spreadsheet template ID", configured: Boolean(process.env.GOOGLE_SHEETS_TEMPLATE_ID) },
];

export default async function SettingsPage() {
  const connection = await checkGoogleWorkspaceConnection();
  return (
    <section className="page-stack">
      <div className="page-heading"><div>
        <p className="eyebrow">Workspace configuration</p>
        <h1>Settings</h1>
        <p className="page-description">Verify the server-side Google integration before creating an academic session.</p>
      </div></div>
      <section className="panel settings-panel">
        <div className="settings-heading"><div>
          <h2>Google Workspace integration</h2>
          <p>Credentials are used only on the server and are never rendered in the browser.</p>
        </div><span className={`config-badge ${connection.status === "connected" ? "config-ready" : "config-pending"}`}>
          {connection.status === "connected" ? "Connected" : connection.status === "not_configured" ? "Setup required" : "Connection failed"}
        </span></div>
        <div className="integration-list">{integrations.map((item) => (
          <div className="integration-row" key={item.label}>
            <span className="integration-indicator" data-ready={item.configured} />
            <span>{item.label}</span><span className="integration-status">{item.configured ? "Present" : "Missing"}</span>
          </div>
        ))}</div>
        <div className="settings-footnote">
          {connection.status === "connected" ? <p>Drive folder: <strong>{connection.folderName}</strong><br />Master template: <strong>{connection.templateName}</strong></p> : <p>{connection.message}</p>}
          <p>Configure values in <code>.env.local</code>. Never prefix credentials with <code>NEXT_PUBLIC_</code> or commit the file.</p>
        </div>
      </section>
      <section className="panel settings-panel">
        <h2>Session workbook requirements</h2>
        <p>The template must contain Dashboard, Settings, Fee Setup, Payments, and Bill Log. Class sheets are validated for each session. Each session workbook will be copied into the configured Drive parent folder.</p>
      </section>
    </section>
  );
}
