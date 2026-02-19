import Link from 'next/link';
import LogoutButton from '@/components/LogoutButton';
import { getApplications } from '@/lib/googleSheets';

export const runtime = 'nodejs';

export default async function DashboardPage() {
  const apps = await getApplications();

  return (
    <main className="container">
      <div className="header">
        <div>
          <h1 className="h1">Applications</h1>
          <div className="subtle">{apps.length} rows loaded from Google Sheets.</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link className="btn" href="/">Home</Link>
          <LogoutButton />
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 14 }}>
        <div className="small">
          Expected sheet columns: <span className="kbd">Faculty Name</span>, <span className="kbd">Personal Details</span>,{' '}
          <span className="kbd">Abstract</span>, <span className="kbd">Proposed Budget</span>, <span className="kbd">Narrative</span>.
        </div>
      </div>

      <div className="list">
        {apps.map((a) => (
          <Link key={a.id} className="cardLink" href={`/applications/${a.id}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ fontWeight: 700 }}>{a.facultyName}</div>
              <div className="small">Row {a.id}</div>
            </div>
            <div className="small" style={{ marginTop: 6 }}>
              Open application →
            </div>
          </Link>
        ))}

        {apps.length === 0 && (
          <div className="error">
            No applications found. Check your Google Sheet tab/range and confirm the service account has access.
          </div>
        )}
      </div>
    </main>
  );
}
