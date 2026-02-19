'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { RubricCategory } from '@/lib/rubric';

type Props = {
  applicationId: string;
  applicantName: string;
  rubric: RubricCategory[];
};

type Scores = {
  significanceImpact: number | null;
  innovationOriginality: number | null;
  approachFeasibility: number | null;
  studentEngagement: number | null;
};

export default function EvaluationForm({ applicationId, applicantName, rubric }: Props) {
  const router = useRouter();
  const evaluatorOptions = useMemo(() => {
    const raw = process.env.NEXT_PUBLIC_EVALUATOR_OPTIONS ?? '';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, []);

  const [evaluator, setEvaluator] = useState('');
  const [scores, setScores] = useState<Scores>({
    significanceImpact: null,
    innovationOriginality: null,
    approachFeasibility: null,
    studentEngagement: null,
  });
  const [comments, setComments] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'ok' | 'error'; message?: string }>({ type: 'idle' });
  const [loading, setLoading] = useState(false);

  function setScore(key: keyof Scores, val: number) {
    setScores((s) => ({ ...s, [key]: val }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ type: 'idle' });

    // Basic validation
    if (!evaluator.trim()) {
      setStatus({ type: 'error', message: 'Please enter/select an evaluator name.' });
      return;
    }

    const requiredKeys: (keyof Scores)[] = ['significanceImpact', 'innovationOriginality', 'approachFeasibility', 'studentEngagement'];
    for (const k of requiredKeys) {
      if (scores[k] === null) {
        const title = rubric.find((r) => r.key === k)?.title ?? k;
        setStatus({ type: 'error', message: `Please select a score for “${title}”.` });
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          applicantName,
          evaluator: evaluator.trim(),
          significanceImpact: scores.significanceImpact,
          innovationOriginality: scores.innovationOriginality,
          approachFeasibility: scores.approachFeasibility,
          studentEngagement: scores.studentEngagement,
          comments,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error ?? 'Could not submit evaluation');
      }

      setStatus({ type: 'ok', message: 'Saved! Your evaluation was recorded in Google Sheets.' });
      router.refresh();
    } catch (err: any) {
      setStatus({ type: 'error', message: err?.message ?? 'Could not submit evaluation' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <div className="sectionTitle">Submit evaluation</div>

      <form onSubmit={onSubmit}>
        {evaluatorOptions.length > 0 ? (
          <div style={{ marginBottom: 12 }}>
            <label className="subtle">Evaluator</label>
            <select className="select" value={evaluator} onChange={(e) => setEvaluator(e.target.value)} style={{ marginTop: 8 }}>
              <option value="">Select…</option>
              {evaluatorOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div style={{ marginBottom: 12 }}>
            <label className="subtle">Evaluator</label>
            <input
              className="input"
              value={evaluator}
              onChange={(e) => setEvaluator(e.target.value)}
              placeholder="Your name or email"
              style={{ marginTop: 8 }}
            />
          </div>
        )}

        {rubric.map((cat) => (
          <div key={cat.key} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{cat.title}</div>
                {cat.description && <div className="small">{cat.description}</div>}
              </div>
              <div className="small">{cat.optional ? 'Optional' : 'Required'}</div>
            </div>

            <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
              {cat.options.map((opt) => {
                const checked = scores[cat.key as keyof Scores] === opt.score;
                return (
                  <label
                    key={opt.score}
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: 10,
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.10)',
                      background: checked ? 'rgba(106,169,255,0.10)' : 'rgba(255,255,255,0.02)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name={cat.key}
                      value={opt.score}
                      checked={checked}
                      onChange={() => setScore(cat.key as keyof Scores, opt.score)}
                      style={{ marginTop: 3 }}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>{opt.score}</div>
                      <div className="small" style={{ color: 'var(--text)' }}>
                        {opt.label}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        ))}

        <div style={{ marginTop: 14 }}>
          <label className="subtle">Comments (optional)</label>
          <textarea
            className="textarea"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Notes for the committee…"
            style={{ marginTop: 8 }}
          />
        </div>

        {status.type === 'ok' && <div className="notice" style={{ marginTop: 12 }}>{status.message}</div>}
        {status.type === 'error' && <div className="error" style={{ marginTop: 12 }}>{status.message}</div>}

        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          <button className="btn btnPrimary" type="submit" disabled={loading}>
            {loading ? 'Saving…' : 'Save evaluation'}
          </button>
        </div>

        <p className="small" style={{ marginBottom: 0, marginTop: 12 }}>
          Saved evaluations append to the “Evaluations” tab in your Google Sheet.
        </p>
      </form>
    </div>
  );
}
