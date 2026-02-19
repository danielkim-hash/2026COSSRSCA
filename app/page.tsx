import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="container">
      <div className="header">
        <div>
          <h1 className="h1">Grant Application Evaluator</h1>
          <div className="subtle">Reads applications from Google Sheets and lets evaluators score with the rubric.</div>
        </div>
        <Link className="btn btnPrimary" href="/dashboard">Open dashboard</Link>
      </div>

      <div className="panel">
        <p style={{ marginTop: 0 }}>
          This site is designed for a small evaluator panel (e.g., 5 faculty). Applications are pulled from a Google Sheet
          (one applicant per row) and displayed in a readable format.
        </p>
        <p className="subtle" style={{ marginBottom: 0 }}>
          If you enabled access protection, you may be redirected to <span className="kbd">/login</span>.
        </p>
      </div>
    </main>
  );
}
