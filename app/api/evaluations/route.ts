import { NextRequest, NextResponse } from 'next/server';
import { appendEvaluation } from '@/lib/googleSheets';

export const runtime = 'nodejs';

function toInt(v: any) {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.trunc(n);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as any;
  if (!body) return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });

  const applicationId = String(body.applicationId ?? '').trim();
  const applicantName = String(body.applicantName ?? '').trim();
  const evaluator = String(body.evaluator ?? '').trim();
  const comments = String(body.comments ?? '');

  const significanceImpact = toInt(body.significanceImpact);
  const innovationOriginality = toInt(body.innovationOriginality);
  const approachFeasibility = toInt(body.approachFeasibility);
  const studentEngagement = toInt(body.studentEngagement);

  if (!applicationId) return NextResponse.json({ ok: false, error: 'Missing applicationId' }, { status: 400 });
  if (!applicantName) return NextResponse.json({ ok: false, error: 'Missing applicantName' }, { status: 400 });
  if (!evaluator) return NextResponse.json({ ok: false, error: 'Missing evaluator' }, { status: 400 });

  // Validate score ranges.
  const inRange = (n: number | null, min: number, max: number) => n !== null && n >= min && n <= max;
  if (!inRange(significanceImpact, 0, 2)) return NextResponse.json({ ok: false, error: 'Invalid score: significanceImpact' }, { status: 400 });
  if (!inRange(innovationOriginality, 0, 2)) return NextResponse.json({ ok: false, error: 'Invalid score: innovationOriginality' }, { status: 400 });
  if (!inRange(approachFeasibility, 0, 2)) return NextResponse.json({ ok: false, error: 'Invalid score: approachFeasibility' }, { status: 400 });
  if (!inRange(studentEngagement, 0, 1)) return NextResponse.json({ ok: false, error: 'Invalid score: studentEngagement' }, { status: 400 });

  try {
    await appendEvaluation({
      applicationId,
      applicantName,
      evaluator,
      significanceImpact: significanceImpact!,
      innovationOriginality: innovationOriginality!,
      approachFeasibility: approachFeasibility!,
      studentEngagement: studentEngagement!,
      comments,
    });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message ?? 'Failed to append evaluation' },
      { status: 500 }
    );
  }
}
