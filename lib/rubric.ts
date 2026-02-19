export type RubricScoreOption = {
  score: number;
  label: string;
};

export type RubricCategory = {
  key: 'significanceImpact' | 'innovationOriginality' | 'approachFeasibility' | 'studentEngagement';
  title: string;
  description?: string;
  options: RubricScoreOption[];
  optional?: boolean;
};

/**
 * Rubric content based on the provided PRSCA Rubric document.
 */
export const RUBRIC: RubricCategory[] = [
  {
    key: 'significanceImpact',
    title: 'Significance & Impact',
    options: [
      {
        score: 2,
        label: 'Exemplary — Clear importance, defined deliverables, strong advancement of current/future work.',
      },
      {
        score: 1,
        label: 'Satisfactory — General importance; deliverables or impact somewhat defined.',
      },
      {
        score: 0,
        label: 'Developing — Limited clarity on significance or deliverables.',
      },
    ],
  },
  {
    key: 'innovationOriginality',
    title: 'Innovation & Originality',
    options: [
      {
        score: 2,
        label: 'Exemplary — Clear innovative elements; Micro-Grant enables new or exploratory work.',
      },
      {
        score: 1,
        label: 'Satisfactory — Some innovation; originality moderately defined.',
      },
      {
        score: 0,
        label: 'Developing — Minimal innovation or unclear contribution.',
      },
    ],
  },
  {
    key: 'approachFeasibility',
    title: 'Approach & Feasibility',
    options: [
      {
        score: 2,
        label: 'Exemplary — Realistic plan, clear timeline, strong alignment between budget and deliverables.',
      },
      {
        score: 1,
        label: 'Satisfactory — Generally feasible; some gaps in plan.',
      },
      {
        score: 0,
        label: 'Developing — Unclear, unrealistic, or weakly connected to deliverables.',
      },
    ],
  },
  {
    key: 'studentEngagement',
    title: 'Student Engagement',
    description: 'Not mandatory, but encouraged.',
    optional: true,
    options: [
      {
        score: 1,
        label: 'Yes — Students participate or benefit detailed',
      },
      {
        score: 0,
        label: 'No — No student participation or benefit detailed',
      },
    ],
  },
];
