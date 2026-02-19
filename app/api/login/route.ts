import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';

export const runtime = 'nodejs';

function hashPasscode(passcode: string) {
  return createHash('sha256').update(passcode).digest('base64url');
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as null | { passcode?: string; next?: string };
  const submitted = (body?.passcode ?? '').trim();
  const next = (body?.next ?? '/dashboard').toString();

  const envPasscode = process.env.EVALUATOR_PASSCODE;

  // If no passcode is configured, we effectively disable auth.
  if (!envPasscode) {
    const res = NextResponse.json({ ok: true, warning: 'EVALUATOR_PASSCODE not set; auth is disabled.' });
    res.cookies.set('eval_auth', 'disabled', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    res.headers.set('x-next', next);
    return res;
  }

  if (!submitted || submitted !== envPasscode) {
    return NextResponse.json({ ok: false, error: 'Invalid passcode' }, { status: 401 });
  }

  const token = hashPasscode(envPasscode);
  const res = NextResponse.json({ ok: true });
  res.cookies.set('eval_auth', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30
  });
  res.headers.set('x-next', next);
  return res;
}
