import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container">
      <div className="header">
        <div>
          <h1 className="h1">Not found</h1>
          <div className="subtle">That application does not exist (or is missing in the sheet).</div>
        </div>
        <Link className="btn" href="/dashboard">Back to dashboard</Link>
      </div>

      <div className="panel">
        <p style={{ marginTop: 0 }}>
          Double-check that the row exists in your Google Sheet and that the sheet tab/range settings match the app.
        </p>
      </div>
    </main>
  );
}
