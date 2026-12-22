import Link from "next/link";

const metrics = [
  { label: "Tuition billed", value: "—", note: "Available after a session is connected" },
  { label: "Vehicle billed", value: "—", note: "Available after a session is connected" },
  { label: "Payments collected", value: "—", note: "Recorded payment transactions" },
  { label: "Outstanding balance", value: "—", note: "Calculated from the session ledger" },
];

export default function DashboardPage() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <div><p className="eyebrow">Overview</p><h1>Dashboard</h1><p className="page-description">A clear view of the selected academic session.</p></div>
        <Link className="button button-primary" href="/settings">Configure session</Link>
      </section>
      <section aria-label="Financial summary" className="metric-grid">
        {metrics.map((metric) => <article className="metric-card" key={metric.label}><p className="metric-label">{metric.label}</p><p className="metric-value">{metric.value}</p><p className="metric-note">{metric.note}</p></article>)}
      </section>
      <section className="panel empty-panel">
        <div className="empty-mark" aria-hidden="true">SF</div>
        <div className="empty-copy"><p className="eyebrow">No session connected</p><h2>Start with an academic session</h2><p>Connect the approved Google Sheets template and Drive folder to load the session register. Financial totals will appear here only after verified workbook data is available.</p><Link className="text-link" href="/settings">Review integration setup <span aria-hidden="true">→</span></Link></div>
      </section>
      <section className="quick-grid" aria-label="Workspace shortcuts">
        <Link className="quick-card" href="/students"><span className="quick-kicker">01</span><strong>Students</strong><span>Student records and class lists</span></Link>
        <Link className="quick-card" href="/billing"><span className="quick-kicker">02</span><strong>Monthly billing</strong><span>Preview and generate monthly charges</span></Link>
        <Link className="quick-card" href="/payments"><span className="quick-kicker">03</span><strong>Payments</strong><span>Collections and receipt history</span></Link>
      </section>
    </div>
  );
}
