const integrations = [
  { label: "Service account email", configured: Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL) },
  { label: "Service account private key", configured: Boolean(process.env.GOOGLE_PRIVATE_KEY) },
  { label: "Drive parent folder", configured: Boolean(process.env.GOOGLE_DRIVE_PARENT_FOLDER_ID) },
  { label: "Master spreadsheet template", configured: Boolean(process.env.GOOGLE_SHEETS_TEMPLATE_ID) },
];

export default function SettingsPage() {
  const ready = integrations.every((item) => item.configured);
  return <section className="page-stack"><div className="page-heading"><div><p className="eyebrow">Workspace configuration</p><h1>Settings</h1><p className="page-description">Configure the server-side Google integration before connecting a session.</p></div></div><section className="panel settings-panel"><div className="settings-heading"><div><h2>Google Workspace integration</h2><p>Only configuration presence is shown. Secret values are never rendered in the browser.</p></div><span className={`config-badge ${ready ? "config-ready" : "config-pending"}`}>{ready ? "Configured" : "Setup required"}</span></div><div className="integration-list">{integrations.map((item) => <div className="integration-row" key={item.label}><span className="integration-indicator" data-ready={item.configured} /><span>{item.label}</span><span className="integration-status">{item.configured ? "Present" : "Missing"}</span></div>)}</div><p className="settings-footnote">Add values to <code>.env.local</code> on the server. Never prefix these variables with <code>NEXT_PUBLIC_</code> and never commit the file.</p></section><section className="panel settings-panel"><h2>Session model</h2><p>Each academic session uses an independent workbook created from the approved template inside the configured Drive parent folder. A session registry will retain only workbook metadata and lifecycle status, not duplicate financial records.</p></section></section>;
}
