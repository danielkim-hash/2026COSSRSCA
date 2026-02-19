# Grant Evaluator App (Next.js + Vercel + Google Sheets)

This is a small internal portal to:

- Read applications from a Google Sheet
- Display each application (Personal Details, Abstract, Proposed Budget, Narrative)
- Let evaluators score using a rubric
- Save evaluations back into the same Google Sheet (in an `Evaluations` tab)

## 1) Google Sheet setup

Create a Google Sheet with **two tabs**:

### Tab 1: `Applications`
Row 1 = headers.

| Column | Header | Notes |
|---|---|---|
| A | Faculty Name | one application per row |
| B | Personal Details | free text |
| C | Abstract | free text |
| D | Proposed Budget | free text |
| E | Narrative | free text |

### Tab 2: `Evaluations`
Row 1 = headers.

| Column | Header |
|---|---|
| A | Timestamp |
| B | Application ID |
| C | Applicant Name |
| D | Evaluator |
| E | Significance & Impact |
| F | Innovation & Originality |
| G | Approach & Feasibility |
| H | Student Engagement |
| I | Comments |

## 2) Google Cloud / Service Account

1. Create a Google Cloud project
2. Enable **Google Sheets API**
3. Create a **Service Account**
4. Create a JSON key for the service account
5. Share the Google Sheet with the service account email (Viewer for read-only; Editor if you want to write evaluations)

## 3) Environment variables

Create a `.env.local` for local dev, and set the same vars in Vercel.

```bash
GOOGLE_SHEET_ID="your_sheet_id"
GOOGLE_SERVICE_ACCOUNT_KEY='{"type":"service_account", ... }'

# Optional
APPLICATIONS_TAB="Applications"
EVALUATIONS_TAB="Evaluations"

# If set, the site requires a shared passcode
EVALUATOR_PASSCODE="set-a-strong-passcode"

# Optional: comma-separated list for the evaluator dropdown
NEXT_PUBLIC_EVALUATOR_OPTIONS="Alice Smith, Bob Jones, ..."
```

## 4) Run locally

```bash
npm install
npm run dev
```

## 5) Deploy to Vercel

- Push this repo to GitHub
- Import into Vercel
- Add the environment variables
- Deploy

## Notes

- If `EVALUATOR_PASSCODE` is not set, auth is disabled.
- `Application ID` is the Google Sheet row number (starting at 2 because row 1 is headers).
