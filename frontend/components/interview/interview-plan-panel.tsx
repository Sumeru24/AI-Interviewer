import { CheckCircle2, ChevronDown, Circle, Clock3, ListChecks } from 'lucide-react';
import {
  INTERVIEW_DURATION_OPTIONS,
  type Interview,
  type InterviewDuration,
} from '@/lib/api/interviews';

type InterviewPlanPhase = {
  label: string;
  shortLabel: string;
  offset: number;
  end: number;
  duration: number;
  objective: string;
  topics: { title: string; detail: string }[];
  questionTypes: string[];
  skills: string[];
  difficulty: string;
  criteria: string[];
  outcome: string;
  focusTopicIndexes?: Partial<Record<InterviewDuration, number[]>>;
};

const phaseDefinitions: InterviewPlanPhase[] = [
  {
    label: 'Introduction & Welcome',
    shortLabel: 'Welcome',
    offset: 0,
    end: 5,
    duration: 5,
    objective: "Understand the candidate's background, communication skills, and professional interests.",
    topics: [
      { title: 'Candidate introduction', detail: 'A concise summary of experience and interests.' },
      { title: 'Educational background', detail: 'Relevant study, coursework, and learning.' },
      { title: 'Career objectives', detail: 'The role and growth the candidate is looking for.' },
      { title: 'Interview expectations', detail: 'A quick alignment on format and goals.' },
    ],
    focusTopicIndexes: { 10: [0, 2], 20: [0, 1, 2] },
    questionTypes: ['Opening and warm-up prompts', 'Education and motivation questions'],
    skills: ['Clear communication', 'Self-awareness', 'Professional motivation'],
    difficulty: 'Foundation',
    criteria: ['Introduces relevant background clearly', 'Explains goals with focus', 'Communicates confidently'],
    outcome: 'A shared understanding of the candidate and the interview ahead.',
  },
  {
    label: 'Experience & Resume Deep Dive',
    shortLabel: 'Experience',
    offset: 5,
    end: 15,
    duration: 10,
    objective: 'Evaluate practical knowledge and the ability to explain experience and decisions.',
    topics: [
      { title: 'Resume-based questions', detail: 'Clarify the scope and impact of previous work.' },
      { title: 'Academic projects', detail: 'Explore goals, contributions, and results.' },
      { title: 'Internship experience', detail: 'Discuss responsibilities and collaboration.' },
      { title: 'Technologies used', detail: 'Understand tools chosen and how they were applied.' },
      { title: 'Technical decisions', detail: 'Unpack alternatives and trade-offs.' },
      { title: 'Challenges and problem-solving', detail: 'Learn how obstacles were handled.' },
    ],
    focusTopicIndexes: { 10: [0, 1, 5], 20: [0, 1, 4, 5] },
    questionTypes: ['Resume and project deep dives', 'Behavioral questions about decisions and challenges'],
    skills: ['Ownership', 'Practical technical judgment', 'Structured explanation', 'Problem-solving'],
    difficulty: 'Intermediate',
    criteria: ['Explains personal contribution', 'Supports decisions with context', 'Connects actions to outcomes'],
    outcome: 'Evidence of hands-on experience and thoughtful decision-making.',
  },
  {
    label: 'Technical & Live Coding',
    shortLabel: 'Technical',
    offset: 15,
    end: 35,
    duration: 20,
    objective: 'Evaluate technical knowledge, coding ability, and logical reasoning.',
    topics: [
      { title: 'Programming fundamentals', detail: 'Apply language and core programming concepts.' },
      { title: 'Data structures and algorithms', detail: 'Select and use suitable approaches.' },
      { title: 'Object-oriented programming', detail: 'Explain modeling, interfaces, and design choices.' },
      { title: 'Database fundamentals', detail: 'Discuss data modeling and query basics.' },
      { title: 'Problem-solving', detail: 'Break a problem into clear, testable steps.' },
      { title: 'Live coding challenge', detail: 'Implement a solution and communicate while working.' },
      { title: 'Time and space complexity', detail: 'Analyze the cost and trade-offs of the solution.' },
    ],
    focusTopicIndexes: { 10: [1, 4, 5, 6], 20: [0, 1, 4, 5, 6] },
    questionTypes: ['Technical concept questions', 'Live coding and test-case follow-ups', 'Complexity analysis'],
    skills: ['Technical fundamentals', 'Algorithmic reasoning', 'Code clarity', 'Testing', 'Communication'],
    difficulty: 'Intermediate to advanced',
    criteria: ['Chooses a sound approach', 'Produces correct, readable code', 'Reasons through edge cases', 'Explains complexity'],
    outcome: 'A clear view of technical depth, implementation, and reasoning.',
  },
  {
    label: 'Review & Wrap-up',
    shortLabel: 'Wrap-up',
    offset: 35,
    end: 45,
    duration: 10,
    objective: 'Evaluate overall understanding and bring the interview to a clear close.',
    topics: [
      { title: 'Follow-up technical questions', detail: 'Clarify or extend earlier technical answers.' },
      { title: 'Trade-off discussions', detail: 'Reflect on alternatives and constraints.' },
      { title: 'Candidate questions', detail: 'Leave room for questions about the role.' },
      { title: 'Final discussion', detail: 'Summarize key points and outstanding context.' },
      { title: 'Interview completion', detail: 'Close the session and confirm next steps.' },
    ],
    focusTopicIndexes: { 10: [1, 2, 4], 20: [0, 1, 2, 4] },
    questionTypes: ['Targeted follow-ups', 'Trade-off and reflection prompts', 'Candidate Q&A'],
    skills: ['Reflection', 'Reasoning', 'Professional communication'],
    difficulty: 'Consolidation',
    criteria: ['Responds consistently to follow-ups', 'Recognizes trade-offs', 'Closes with clear, relevant questions'],
    outcome: 'A complete discussion with space for candidate questions and closure.',
  },
];

function getPhaseDurations(durationMinutes: number) {
  const duration = INTERVIEW_DURATION_OPTIONS.find((option) => option === durationMinutes) ?? 45;
  const weights = phaseDefinitions.map((phase) => phase.duration);
  const exactDurations = weights.map((weight) => (weight * duration) / 45);
  const phaseDurations = exactDurations.map(Math.floor);
  const remainingMinutes = duration - phaseDurations.reduce((total, phase) => total + phase, 0);
  const largestRemainders = exactDurations
    .map((exact, index) => ({ index, fraction: exact - phaseDurations[index] }))
    .sort((left, right) => right.fraction - left.fraction || left.index - right.index);

  for (let index = 0; index < remainingMinutes; index += 1) {
    phaseDurations[largestRemainders[index].index] += 1;
  }

  return { duration, phaseDurations };
}

function buildInterviewPlan(durationMinutes: number): InterviewPlanPhase[] {
  const { duration, phaseDurations } = getPhaseDurations(durationMinutes);
  let offset = 0;

  return phaseDefinitions.map((phase, index) => {
    const phaseDuration = phaseDurations[index];
    const topicIndexes = phase.focusTopicIndexes?.[duration];
    const plannedPhase = {
      ...phase,
      topics: topicIndexes
        ? phase.topics.filter((_, topicIndex) => topicIndexes.includes(topicIndex))
        : phase.topics,
      offset,
      duration: phaseDuration,
      end: offset + phaseDuration,
    };
    offset += phaseDuration;
    return plannedPhase;
  });
}

type InterviewPlanPanelProps = {
  interviewTitle: string;
  questionStyle?: Interview['question_style'];
  durationMinutes: number;
  interviewStatus: Interview['status'];
  elapsedSeconds: number;
  remainingSeconds: number;
};

function formatClock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

function getPhaseState(
  phase: InterviewPlanPhase,
  interviewStatus: Interview['status'],
  elapsedMinutes: number
) {
  if (interviewStatus === 'completed' || (interviewStatus === 'in_progress' && elapsedMinutes >= phase.end)) {
    return 'complete';
  }
  if (interviewStatus === 'in_progress' && elapsedMinutes >= phase.offset && elapsedMinutes < phase.end) {
    return 'active';
  }
  return 'upcoming';
}

export function InterviewPlanPanel({
  interviewTitle,
  questionStyle,
  durationMinutes,
  interviewStatus,
  elapsedSeconds,
  remainingSeconds,
}: InterviewPlanPanelProps) {
  const { duration } = getPhaseDurations(durationMinutes);
  const interviewPlan = buildInterviewPlan(duration);
  const elapsedMinutes = elapsedSeconds / 60;
  const activePhaseIndex = interviewPlan.findIndex(
    (phase) => interviewStatus === 'in_progress' && elapsedMinutes >= phase.offset && elapsedMinutes < phase.end
  );
  const expandedPhaseIndex = activePhaseIndex >= 0
    ? activePhaseIndex
    : interviewStatus === 'in_progress' && elapsedMinutes >= duration
      ? interviewPlan.length - 1
      : 0;
  const formatLabel = {
    mixed: 'Mixed · conversational + coding',
    technical: 'Technical · concepts + coding',
    behavioral: 'Behavioral · experience focused',
  }[questionStyle ?? 'mixed'];

  const overview = [
    { label: 'Role', value: interviewTitle || 'Software Engineer' },
    { label: 'Duration', value: `${duration} minutes` },
    { label: 'Difficulty', value: 'Progressive' },
    { label: 'Format', value: formatLabel },
    { label: 'Questions', value: 'Adaptive, not fixed' },
  ];

  return (
    <section
      aria-labelledby="interview-plan-title"
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-background"
    >
      <div className="shrink-0 space-y-3 border-b border-border p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{duration}-minute structure</p>
            <h2 id="interview-plan-title" className="mt-1 text-lg font-semibold">Detailed interview plan</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review the phases, topics, and evaluation focus before you begin.
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-border bg-muted/40 px-3 py-2 text-right">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {interviewStatus === 'in_progress' ? 'Time remaining' : 'Total duration'}
            </p>
            <p className="mt-0.5 flex items-center justify-end gap-1.5 text-sm font-semibold tabular-nums">
              <Clock3 className="h-3.5 w-3.5 text-primary" />
              {interviewStatus === 'in_progress'
                ? formatClock(remainingSeconds)
                : formatClock(duration * 60)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {overview.map((item) => (
            <div key={item.label} className="min-w-0 rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
              <p className="text-[11px] font-medium text-muted-foreground">{item.label}</p>
              <p className="mt-0.5 truncate text-xs font-semibold" title={item.value}>{item.value}</p>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-primary/5 px-3 py-2.5 text-sm">
          <ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>
            <span className="font-semibold">Objectives: </span>
            assess communication, practical experience, technical reasoning, and problem-solving.
          </p>
        </div>

        <ol aria-label="Interview phase sequence" className="grid grid-cols-4 gap-2">
          {interviewPlan.map((phase, index) => {
            const state = getPhaseState(phase, interviewStatus, elapsedMinutes);
            return (
              <li key={phase.label} className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                      state === 'complete'
                        ? 'border-primary bg-primary text-primary-foreground'
                        : state === 'active'
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    {state === 'complete' ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                  </span>
                  <span className={`h-px flex-1 ${index < interviewPlan.length - 1 ? 'bg-border' : 'hidden'}`} />
                </div>
                <p className={`mt-1 truncate text-[11px] ${state === 'active' ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
                  <span className="hidden sm:inline">{phase.shortLabel}</span>
                  <span className="sm:hidden">Phase {index + 1}</span>
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
        {interviewPlan.map((phase, index) => {
          const state = getPhaseState(phase, interviewStatus, elapsedMinutes);
          const isExpanded = index === expandedPhaseIndex;
          return (
            <details
              key={phase.label}
              open={isExpanded}
              className={`group rounded-lg border bg-background ${
                state === 'active' ? 'border-primary/50 ring-1 ring-primary/10' : 'border-border'
              }`}
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-3 [&::-webkit-details-marker]:hidden">
                <div className="flex min-w-0 items-start gap-2.5">
                  {state === 'complete' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  ) : state === 'active' ? (
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-sm font-semibold">Phase {index + 1}: {phase.label}</span>
                      {state === 'active' && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">Current phase</span>
                      )}
                      {state === 'complete' && (
                        <span className="text-[10px] font-medium text-muted-foreground">Complete</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{phase.objective}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground">
                    {phase.duration} min
                  </span>
                  <ChevronDown className="mt-0.5 h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
                </div>
              </summary>

              <div className="space-y-3 border-t border-border px-3 pb-3 pt-3">
                <section>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Topics and subtopics</h3>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {phase.topics.map((topic) => (
                      <li key={topic.title} className="rounded-md bg-muted/35 px-2.5 py-2">
                        <p className="text-xs font-medium">{topic.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{topic.detail}</p>
                      </li>
                    ))}
                  </ul>
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                  <section>
                    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Expected question types</h3>
                    <ul className="mt-1.5 space-y-1">
                      {phase.questionTypes.map((item) => (
                        <li key={item} className="text-xs leading-relaxed text-muted-foreground">
                          <span aria-hidden="true">- </span>{item}
                        </li>
                      ))}
                    </ul>
                  </section>
                  <section>
                    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Skills evaluated</h3>
                    <ul className="mt-1.5 space-y-1">
                      {phase.skills.map((item) => (
                        <li key={item} className="text-xs leading-relaxed text-muted-foreground">
                          <span aria-hidden="true">- </span>{item}
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                <section className="rounded-md border border-border/70 px-3 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Evaluation criteria</h3>
                    <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">
                      Difficulty: {phase.difficulty}
                    </span>
                  </div>
                  <ul className="mt-1.5 grid gap-x-4 gap-y-1 sm:grid-cols-2">
                    {phase.criteria.map((item) => (
                      <li key={item} className="text-xs leading-relaxed text-muted-foreground">
                        <span aria-hidden="true">- </span>{item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 border-t border-border/70 pt-2 text-xs leading-relaxed">
                    <span className="font-semibold">Expected outcome: </span>
                    <span className="text-muted-foreground">{phase.outcome}</span>
                  </p>
                </section>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
