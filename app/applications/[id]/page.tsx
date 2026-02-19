import Link from 'next/link';
import { notFound } from 'next/navigation';
import EvaluationForm from '@/components/EvaluationForm';
import LogoutButton from '@/components/LogoutButton';
import { getApplicationById, getEvaluationsForApplication } from '@/lib/googleSheets';
import { RUBRIC } from '@/lib/rubric';

export const runtime = 'nodejs';

export default async function ApplicationPage({ params }: { params: { id: string } }) {
  const app = await getApplicationById(params.id);
  if (!app) return notFound();

  const evaluations = await getEvaluationsForApplication(app.id);

  return (
    <main className="container">
      <div className="header">
        <div>
          <h1 className="h1">{app.facultyName}</h1>
          <div className="subtle">Application row {app.id}</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link className="btn" href="/dashboard">Back</Link>
          <LogoutButton />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="panel">
          <div className="sectionTitle">Application</div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Personal Details</div>
            <div className="contentBlock">{app.personalDetails || '—'}</div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Abstract</div>
            <div className="contentBlock">{app.abstract || '—'}</div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Proposed Budget</div>
            <div className="contentBlock">{app.proposedBudget || '—'}</div>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Narrative</div>
            <div className="contentBlock">{app.narrative || '—'}</div>
          </div>
        </div>

        <div className="grid" style={{ gap: 14 }}>
          <EvaluationForm applicationId={app.id} applicantName={app.facultyName} rubric={RUBRIC} />

          <div className="panel">
            <div className="sectionTitle">Submitted evaluations</div>
            <div className="small" style={{ marginBottom: 10 }}>
              {evaluations.length} submission(s) recorded.
            </div>

            {evaluations.length === 0 ? (
              <div className="small">No evaluations yet.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Evaluator</th>
                    <th>Scores</th>
                    <th>Comments</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluations.map((e, idx) => (
                    <tr key={`${e.timestamp}-${idx}`}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{e.evaluator || '—'}</div>
                        <div className="small">{e.timestamp}</div>
                      </td>
                      <td className="small">
                        S&amp;I: <b>{e.significanceImpact}</b>
                        <br />
                        I&amp;O: <b>{e.innovationOriginality}</b>
                        <br />
                        A&amp;F: <b>{e.approachFeasibility}</b>
                        <br />
                        Student: <b>{e.studentEngagement}</b>
                      </td>
                      <td className="small" style={{ whiteSpace: 'pre-wrap' }}>{e.comments || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <hr className="hr" />
            <div className="small">
              Note: the evaluations table reads from the <span className="kbd">Evaluations</span> tab. If you want one row per
              applicant with columns for each evaluator, you can adjust the storage format.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
