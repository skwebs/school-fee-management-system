const reports = ["Student-wise outstanding balance", "Class-wise outstanding balance", "Monthly billed amount", "Monthly collection", "Payment history by date, student, and mode", "Vehicle fee summary"];

export default function ReportsPage() {
  return <section className="page-stack"><div className="page-heading"><div><p className="eyebrow">Financial insight</p><h1>Reports</h1><p className="page-description">Session reports based on verified workbook data.</p></div></div><div className="panel report-list">{reports.map((report, index) => <div className="report-row" key={report}><span className="report-index">{String(index + 1).padStart(2, "0")}</span><span>{report}</span><span className="report-state">Awaiting session</span></div>)}</div></section>;
}
