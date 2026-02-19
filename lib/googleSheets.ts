import { google } from 'googleapis';

export type ApplicationRow = {
  id: string; // stringified row number (starting at 2)
  facultyName: string;
  personalDetails: string;
  abstract: string;
  proposedBudget: string;
  narrative: string;
};

export type Evaluation = {
  timestamp: string;
  applicationId: string;
  applicantName: string;
  evaluator: string;
  significanceImpact: number;
  innovationOriginality: number;
  approachFeasibility: number;
  studentEngagement: number;
  comments: string;
};

function requireEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable: ${name}`);
  return v;
}

function getCreds() {
  const raw = requireEnv('GOOGLE_SERVICE_ACCOUNT_KEY');
  let parsed: any;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      'GOOGLE_SERVICE_ACCOUNT_KEY must be a JSON string. In Vercel, paste the full service account JSON as the value.'
    );
  }
  if (!parsed.client_email || !parsed.private_key) {
    throw new Error('Service account JSON is missing client_email or private_key.');
  }
  return parsed as { client_email: string; private_key: string };
}

async function getSheets() {
  const creds = getCreds();
  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
}

export async function getApplications(): Promise<ApplicationRow[]> {
  const sheetId = requireEnv('GOOGLE_SHEET_ID');
  const tab = process.env.APPLICATIONS_TAB ?? 'Applications';
  const sheets = await getSheets();

  // Expected columns:
  // A: Faculty Name
  // B: Personal Details
  // C: Abstract
  // D: Proposed Budget
  // E: Narrative
  const range = `${tab}!A2:E`;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
    valueRenderOption: 'FORMATTED_VALUE',
  });

  const values = res.data.values ?? [];

  return values.map((row, idx) => {
    const rowNumber = idx + 2; // because we started at A2
    const [facultyName, personalDetails, abstract, proposedBudget, narrative] = row;
    return {
      id: String(rowNumber),
      facultyName: String(facultyName ?? '').trim(),
      personalDetails: String(personalDetails ?? ''),
      abstract: String(abstract ?? ''),
      proposedBudget: String(proposedBudget ?? ''),
      narrative: String(narrative ?? ''),
    };
  }).filter(a => a.facultyName.length > 0);
}

export async function getApplicationById(id: string): Promise<ApplicationRow | null> {
  const all = await getApplications();
  return all.find(a => a.id === id) ?? null;
}

export async function getEvaluationsForApplication(applicationId: string): Promise<Evaluation[]> {
  const sheetId = requireEnv('GOOGLE_SHEET_ID');
  const tab = process.env.EVALUATIONS_TAB ?? 'Evaluations';
  const sheets = await getSheets();

  // Expected columns (row 1 headers):
  // A Timestamp
  // B Application ID
  // C Applicant Name
  // D Evaluator
  // E Significance & Impact
  // F Innovation & Originality
  // G Approach & Feasibility
  // H Student Engagement
  // I Comments
  const range = `${tab}!A2:I`;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
    valueRenderOption: 'FORMATTED_VALUE',
  });

  const values = res.data.values ?? [];

  const rows: Evaluation[] = values.map((r) => ({
    timestamp: String(r?.[0] ?? ''),
    applicationId: String(r?.[1] ?? ''),
    applicantName: String(r?.[2] ?? ''),
    evaluator: String(r?.[3] ?? ''),
    significanceImpact: Number(r?.[4] ?? 0),
    innovationOriginality: Number(r?.[5] ?? 0),
    approachFeasibility: Number(r?.[6] ?? 0),
    studentEngagement: Number(r?.[7] ?? 0),
    comments: String(r?.[8] ?? ''),
  }));

  return rows
    .filter((e) => e.applicationId === applicationId)
    .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
}

export async function appendEvaluation(e: Omit<Evaluation, 'timestamp'>): Promise<void> {
  const sheetId = requireEnv('GOOGLE_SHEET_ID');
  const tab = process.env.EVALUATIONS_TAB ?? 'Evaluations';
  const sheets = await getSheets();

  const now = new Date().toISOString();

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${tab}!A:I`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[
        now,
        e.applicationId,
        e.applicantName,
        e.evaluator,
        e.significanceImpact,
        e.innovationOriginality,
        e.approachFeasibility,
        e.studentEngagement,
        e.comments,
      ]],
    },
  });
}
