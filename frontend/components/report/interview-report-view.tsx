'use client';

import type { ReactNode } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Code2,
  FileText,
  Printer,
  RefreshCw,
  ShieldCheck,
  Target,
  VolumeX,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  AnswerAnalysis,
  CommunicationAnalysis,
  CompetencyEvaluation,
  ConversationMessage,
  EvidenceCitation,
  InterviewIntelligenceReport,
  MetricResult,
  MistakeItem,
} from '@/lib/api/interviews';
import {
  BulletList,
  EmptyState,
  EvidenceList,
  FieldBlock,
  MetricCard,
  Pill,
  ReportCard,
  ReportSection,
  ScoreMark,
  formatReportDate,
  formatReportDateTime,
  pillToneForBand,
  pillToneForStatus,
} from './report-primitives';

const SECTION_LINKS = [
  { id: 'executive-summary', letter: 'A', label: 'Executive summary' },
  { id: 'competencies', letter: 'B', label: 'Competency evaluation' },
  { id: 'questions', letter: 'C', label: 'Question analysis' },
  { id: 'mistakes', letter: 'D', label: 'Mistake intelligence' },
  { id: 'communication', letter: 'E', label: 'Communication' },
  { id: 'problem-solving', letter: 'F', label: 'Problem-solving & code' },
  { id: 'answer-comparison', letter: 'G', label: 'Ideal answer comparison' },
  { id: 'roadmap', letter: 'H', label: 'Learning roadmap' },
  { id: 'verdict', letter: 'I', label: 'Interviewer verdict' },
];

const QUESTION_TYPE_LABELS: Record<string, string> = {
  technical: 'Technical',
  behavioral: 'Behavioral',
  situational: 'Situational',
  coding: 'Coding',
  experience: 'Experience',
  other: 'General',
};

const ANSWER_STATUS_LABELS: Record<string, string> = {
  correct: 'Correct',
  partially_correct: 'Partially correct',
  incorrect: 'Incorrect',
  open_ended: 'Open-ended',
  no_answer: 'No answer',
  not_evaluated: 'Not evaluated',
};

const SEVERITY_TONE: Record<string, 'red' | 'amber' | 'slate'> = {
  critical: 'red',
  major: 'red',
  moderate: 'amber',
  minor: 'slate',
};

function humanize(value: string): string {
  return value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function questionRefs(numbers: number[]): string {
  if (!numbers.length) return 'No question reference';
  return numbers.map((number) => `Q${number}`).join(', ');
}

function hasItems(items: string[] | undefined | null): boolean {
  return Boolean(items && items.length);
}

function MetaItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-white/90">{value}</dd>
    </div>
  );
}

function AvailabilityPanel({
  report,
}: {
  report: InterviewIntelligenceReport;
}) {
  const availability = report.data_availability;
  const items = [
    {
      label: 'Transcript',
      available: availability.transcript_available,
      unavailableLabel: 'Not available',
    },
    {
      label: 'Audio delivery',
      available: availability.audio_available,
      unavailableLabel: 'Not evaluated',
    },
    {
      label: 'Code submission',
      available: availability.code_available,
      unavailableLabel: 'Not evaluated',
    },
    {
      label: 'Resume',
      available: availability.resume_available,
      unavailableLabel: 'Not available',
    },
    {
      label: 'Job description',
      available: availability.job_description_available,
      unavailableLabel: 'Not provided',
    },
    {
      label: 'Reference answers',
      available: availability.reference_answers_available,
      unavailableLabel: 'Not stored',
    },
    {
      label: 'Per-question metadata',
      available: availability.question_metadata_available,
      unavailableLabel: 'Reconstructed',
    },
  ];

  return (
    <ReportCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#142235]">
            Evidence coverage
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#5D665F]">
            Every finding in this report is limited to the evidence stored for
            this interview. Nothing is inferred from audio that was not
            recorded.
          </p>
        </div>
        <Pill tone="navy">Evidence first</Pill>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <Pill
            key={item.label}
            tone={item.available ? 'emerald' : 'slate'}
          >
            {item.available
              ? item.label
              : `${item.label}: ${item.unavailableLabel}`}
          </Pill>
        ))}
      </div>

      {availability.notes.length > 0 && (
        <ul className="mt-4 space-y-1.5 border-t border-[#ECEAE2] pt-4">
          {availability.notes.map((note, index) => (
            <li
              key={`${note}-${index}`}
              className="flex items-start gap-2 text-xs leading-5 text-[#6B726B]"
            >
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#B7791F]" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      )}
    </ReportCard>
  );
}

function CompetencyCard({
  competency,
}: {
  competency: CompetencyEvaluation;
}) {
  return (
    <ReportCard className="flex h-full flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#142235]">
            {competency.label}
          </h3>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#7A8178]">
            {competency.key.replaceAll('_', ' ')}
          </p>
        </div>
        <ScoreMark score={competency.score} size="sm" />
      </div>

      <p className="mt-4 text-sm leading-6 text-[#3F4A43]">
        {competency.summary}
      </p>

      {(hasItems(competency.what_went_well) ||
        hasItems(competency.what_was_missing)) && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0E6B4B]">
              What went well
            </h4>
            <BulletList
              items={competency.what_went_well}
              tone="positive"
              emptyLabel="No positive evidence was recorded."
              className="mt-2"
            />
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A5A00]">
              What was missing
            </h4>
            <BulletList
              items={competency.what_was_missing}
              tone="missing"
              emptyLabel="No specific gap was recorded."
              className="mt-2"
            />
          </div>
        </div>
      )}

      <details className="group mt-5 border-t border-[#ECEAE2] pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#273D55] [&::-webkit-details-marker]:hidden">
          Why it matters and what to practise
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-4 space-y-4">
          <FieldBlock label="Why interviewers care">
            {competency.why_it_matters}
          </FieldBlock>
          <FieldBlock label="Score reasoning">
            {competency.score.justification}
          </FieldBlock>
          <FieldBlock label="Practice advice">
            <BulletList
              items={competency.improvement_advice}
              tone="neutral"
              emptyLabel="No specific practice advice was recorded."
            />
          </FieldBlock>
          <FieldBlock label="Supporting evidence">
            <EvidenceList
              evidence={competency.evidence}
              emptyLabel="No direct quote was stored for this competency."
            />
          </FieldBlock>
        </div>
      </details>
    </ReportCard>
  );
}

function QuestionAnalysisCard({
  analysis,
  defaultOpen,
}: {
  analysis: AnswerAnalysis;
  defaultOpen: boolean;
}) {
  const scoreTone =
    analysis.score.value === null
      ? 'text-[#7A8178]'
      : analysis.score.value >= 75
        ? 'text-[#0E6B4B]'
        : analysis.score.value >= 45
          ? 'text-[#8A5A00]'
          : 'text-[#9B3732]';

  return (
    <details
      open={defaultOpen ? true : undefined}
      className="report-card group rounded-2xl border border-[#DEDCD3] bg-white"
    >
      <summary className="cursor-pointer list-none p-5 [&::-webkit-details-marker]:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142235] font-mono text-xs font-semibold text-white">
            {String(analysis.question_number).padStart(2, '0')}
          </span>
          <Pill tone="navy">
            {QUESTION_TYPE_LABELS[analysis.question_type] ??
              humanize(analysis.question_type)}
          </Pill>
          <Pill tone={pillToneForStatus(analysis.answer_status)}>
            {ANSWER_STATUS_LABELS[analysis.answer_status] ??
              humanize(analysis.answer_status)}
          </Pill>
          {analysis.analysis_status !== 'complete' && (
            <Pill tone="amber">{humanize(analysis.analysis_status)}</Pill>
          )}
          <span
            className={cn(
              'ml-auto text-sm font-semibold tabular-nums',
              scoreTone
            )}
          >
            {analysis.score.value !== null
              ? `${analysis.score.value}/100`
              : 'Not scored'}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#7A8178] transition-transform group-open:rotate-180" />
        </div>
        <p className="mt-3 text-base font-semibold leading-7 text-[#142235]">
          {analysis.question}
        </p>
      </summary>

      <div className="space-y-5 border-t border-[#ECEAE2] p-5">
        <div className="grid gap-5 md:grid-cols-2">
          <FieldBlock label="Your recorded answer">
            <div className="whitespace-pre-wrap rounded-xl bg-[#F8F8F5] px-3 py-2.5">
              {analysis.candidate_answer || 'No answer was recorded.'}
            </div>
          </FieldBlock>
          <FieldBlock label="Interviewer expectation">
            {analysis.interviewer_expectation}
          </FieldBlock>
        </div>

        <FieldBlock label="Assessment">
          {analysis.correctness_explanation ||
            'No assessment was recorded for this answer.'}
        </FieldBlock>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0E6B4B]">
              Correct
            </h4>
            <BulletList
              items={analysis.what_was_correct}
              tone="positive"
              emptyLabel="No correct points were recorded."
              className="mt-2"
            />
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9B3732]">
              Incorrect
            </h4>
            <BulletList
              items={analysis.what_was_incorrect}
              tone="negative"
              emptyLabel="No incorrect points were recorded."
              className="mt-2"
            />
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A5A00]">
              Missing
            </h4>
            <BulletList
              items={analysis.what_was_missing}
              tone="missing"
              emptyLabel="No missing points were recorded."
              className="mt-2"
            />
          </div>
        </div>

        {(analysis.ideal_answer || analysis.improved_answer) && (
          <div className="grid gap-4 md:grid-cols-2">
            {analysis.ideal_answer && (
              <FieldBlock label="Excellent interview-level answer">
                <div className="whitespace-pre-wrap rounded-xl border border-[#B9DCCB] bg-[#F4FAF7] px-3 py-2.5">
                  {analysis.ideal_answer}
                </div>
              </FieldBlock>
            )}
            {analysis.improved_answer && (
              <FieldBlock label="How to improve your answer">
                <div className="whitespace-pre-wrap rounded-xl border border-[#EAD9B5] bg-[#FDF9EF] px-3 py-2.5">
                  {analysis.improved_answer}
                </div>
              </FieldBlock>
            )}
          </div>
        )}

        {(hasItems(analysis.follow_up_questions) ||
          hasItems(analysis.learning_recommendations)) && (
          <div className="grid gap-4 md:grid-cols-2">
            {hasItems(analysis.follow_up_questions) && (
              <FieldBlock label="Likely follow-up questions">
                <BulletList items={analysis.follow_up_questions} />
              </FieldBlock>
            )}
            {hasItems(analysis.learning_recommendations) && (
              <FieldBlock label="What to study next">
                <BulletList items={analysis.learning_recommendations} />
              </FieldBlock>
            )}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <FieldBlock label="Score reasoning">
            {analysis.score.justification}
          </FieldBlock>
          <FieldBlock label="Answer evidence">
            <EvidenceList
              evidence={analysis.score.evidence}
              emptyLabel="No direct answer quote was stored."
            />
          </FieldBlock>
        </div>
      </div>
    </details>
  );
}

function MistakeCard({ mistake }: { mistake: MistakeItem }) {
  return (
    <ReportCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={SEVERITY_TONE[mistake.severity] ?? 'slate'}>
              {mistake.severity}
            </Pill>
            <Pill tone="navy">{humanize(mistake.category)}</Pill>
            {mistake.recurrence === 'repeated' && (
              <Pill tone="red">Repeated across questions</Pill>
            )}
          </div>
          <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em] text-[#142235]">
            {mistake.title}
          </h3>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#7A8178]">
            {questionRefs(mistake.question_numbers)}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-[#3F4A43]">
        {mistake.explanation}
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <FieldBlock label="Root cause">{mistake.root_cause}</FieldBlock>
        <FieldBlock label="Correction">{mistake.correction}</FieldBlock>
        <FieldBlock label="Prevention">{mistake.prevention}</FieldBlock>
      </div>

      {mistake.evidence.length > 0 && (
        <div className="mt-5 border-t border-[#ECEAE2] pt-4">
          <EvidenceList evidence={mistake.evidence} maxItems={3} />
        </div>
      )}
    </ReportCard>
  );
}

function AudioPanel({ communication }: { communication: CommunicationAnalysis }) {
  const audio = communication.audio;
  const metricRows: Array<[string, MetricResult]> = [
    ['Speaking speed', audio.speaking_speed],
    ['Long pauses', audio.long_pauses],
  ];

  return (
    <ReportCard className="border-[#E4E0D2] bg-[#FAF7ED] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E4E0D2] bg-white text-[#8A5A00]">
            <VolumeX className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-[#142235]">
              Audio delivery
            </h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#5D665F]">
              {audio.reason}
            </p>
          </div>
        </div>
        <Pill tone="amber">Not evaluated</Pill>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {metricRows.map(([label, metric]) => (
          <div
            key={label}
            className="rounded-xl border border-[#E9E3D2] bg-white/70 px-3 py-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B623F]">
                {label}
              </p>
              <Pill tone="slate">Not available</Pill>
            </div>
            <p className="mt-2 text-xs leading-5 text-[#6B726B]">
              {metric.assessment}
            </p>
          </div>
        ))}
      </div>
    </ReportCard>
  );
}

function CodeSubmissionCard({
  submission,
}: {
  submission: InterviewIntelligenceReport['problem_solving_analysis']['submissions'][number];
}) {
  const executionTone =
    submission.execution_status === 'executed_successfully'
      ? 'emerald'
      : submission.execution_status === 'execution_failed'
        ? 'red'
        : 'slate';

  const facets: Array<[string, string]> = [
    ['Problem understanding', submission.problem_understanding],
    ['Approach selection', submission.approach_selection],
    ['Logical reasoning', submission.logical_reasoning],
    ['Algorithm selection', submission.algorithm_selection],
    ['Edge cases', submission.edge_cases],
    ['Optimization', submission.optimization],
    ['Time complexity', submission.time_complexity],
    ['Space complexity', submission.space_complexity],
    ['Code quality', submission.code_quality],
  ];

  return (
    <ReportCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="navy">
              Submission {submission.submission_index}
            </Pill>
            <Pill tone="slate">{submission.language}</Pill>
            <Pill tone={executionTone}>
              {humanize(submission.execution_status)}
            </Pill>
            {submission.analysis_status !== 'complete' && (
              <Pill tone="amber">{humanize(submission.analysis_status)}</Pill>
            )}
          </div>
          <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em] text-[#142235]">
            Code review
          </h3>
        </div>
        <ScoreMark score={submission.score} size="sm" />
      </div>

      {submission.execution_summary && (
        <p className="mt-3 rounded-xl bg-[#F8F8F5] px-3 py-2 text-xs leading-5 text-[#5D665F]">
          {submission.execution_summary}
        </p>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {facets.map(([label, value]) => (
          <FieldBlock key={label} label={label}>
            {value}
          </FieldBlock>
        ))}
      </div>

      <div className="mt-5 border-t border-[#ECEAE2] pt-4">
        <FieldBlock label="Score reasoning">
          {submission.score.justification}
        </FieldBlock>
        {submission.score.evidence.length > 0 && (
          <div className="mt-4">
            <EvidenceList evidence={submission.score.evidence} maxItems={2} />
          </div>
        )}
      </div>

      <details className="group mt-4 border-t border-[#ECEAE2] pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#273D55] [&::-webkit-details-marker]:hidden">
          View submitted code
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <pre className="mt-3 max-h-[420px] overflow-auto rounded-xl bg-[#142235] p-4 text-xs leading-6 text-[#E7F2EC]">
          <code>{submission.code}</code>
        </pre>
      </details>
    </ReportCard>
  );
}

export function TranscriptAppendix({
  transcript,
}: {
  transcript?: ConversationMessage[] | null;
}) {
  const messages = (transcript ?? []).filter(
    (message) => message.role !== 'system' && message.content?.trim()
  );

  if (!messages.length) return null;

  return (
    <details className="report-card group rounded-2xl border border-[#DEDCD3] bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 [&::-webkit-details-marker]:hidden">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DEDCD3] bg-[#F8F8F5] text-[#273D55]">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#142235]">
              Appendix: full interview transcript
            </h2>
            <p className="mt-0.5 text-xs text-[#7A8178]">
              {messages.length} stored message{messages.length === 1 ? '' : 's'}.
              Shown for verification.
            </p>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#7A8178] transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-4 border-t border-[#ECEAE2] p-5">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={cn(
              'max-w-[92%] rounded-2xl px-4 py-3',
              message.role === 'user'
                ? 'ml-auto border border-[#B9DCCB] bg-[#F1F8F4]'
                : 'mr-auto border border-[#E3E1D8] bg-[#F8F8F5]'
            )}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A8178]">
              {message.role === 'user' ? 'Candidate' : 'Interviewer'}
            </p>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-[#334039]">
              {message.content}
            </p>
          </div>
        ))}
      </div>
    </details>
  );
}

export function InterviewIntelligenceReportView({
  report,
  transcript,
  onRegenerate,
  isRegenerating = false,
}: {
  report: InterviewIntelligenceReport;
  transcript?: ConversationMessage[] | null;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}) {
  const executive = report.executive_summary;
  const roadmap = report.learning_roadmap;
  const communication = report.communication_analysis;
  const mistakes = report.mistake_intelligence;
  const problemSolving = report.problem_solving_analysis;

  return (
    <div className="intelligence-report min-h-full bg-[#F8F8F5] text-[#142235]">
      <header className="report-no-print border-b border-[#DCDAD0] bg-[#142235] text-white">
        <div className="mx-auto max-w-[1180px] px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9FE0C4]">
                Interview Intelligence Report
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">
                {report.candidate.name}
              </h1>
              <p className="mt-2 text-sm font-medium text-white/60 sm:text-base">
                {report.interview.title}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <Printer className="h-3.5 w-3.5" />
                Print report
              </button>
              {onRegenerate && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  disabled={isRegenerating}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    className={cn(
                      'h-3.5 w-3.5',
                      isRegenerating && 'animate-spin'
                    )}
                  />
                  {isRegenerating ? 'Rebuilding' : 'Regenerate'}
                </button>
              )}
            </div>
          </div>

          <dl className="mt-8 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <MetaItem
              label="Completed"
              value={formatReportDate(report.interview.completed_at)}
            />
            <MetaItem
              label="Duration"
              value={
                report.interview.duration_minutes !== null
                  ? `${report.interview.duration_minutes} minutes`
                  : 'Not recorded'
              }
            />
            <MetaItem
              label="Questions answered"
              value={`${report.interview.answered_question_count} of ${report.interview.question_count}`}
            />
            <MetaItem
              label="Code submissions"
              value={report.interview.code_submission_count}
            />
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <div className="lg:grid lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-12">
          <aside className="report-no-print hidden lg:block">
            <div className="sticky top-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7A8178]">
                Contents
              </p>
              <nav className="mt-3 space-y-1">
                {SECTION_LINKS.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group flex items-center gap-3 rounded-lg px-2 py-1.5 text-xs font-medium text-[#5D665F] transition hover:bg-white hover:text-[#142235]"
                  >
                    <span className="font-mono text-[10px] text-[#9A9F97] group-hover:text-[#15966A]">
                      {section.letter}
                    </span>
                    {section.label}
                  </a>
                ))}
              </nav>
              <div className="mt-6 border-t border-[#DEDCD3] pt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8178]">
                  Generated
                </p>
                <p className="mt-1 text-xs leading-5 text-[#5D665F]">
                  {formatReportDateTime(report.generated_at)}
                </p>
                <p className="mt-2 text-[10px] leading-4 text-[#8A9189]">
                  Practice assessment only. Not a hiring decision.
                </p>
              </div>
            </div>
          </aside>

          <main className="min-w-0 space-y-12">
            <ReportSection
              id="executive-summary"
              letter="A"
              title="Executive Summary"
              description="A concise, evidence-backed reading of how this interview went, where the strongest signals were, and what matters most next."
            >
              <ReportCard className="overflow-hidden">
                <div className="grid lg:grid-cols-[230px_minmax(0,1fr)]">
                  <div className="flex flex-col justify-center border-b border-[#ECEAE2] bg-[#FBFAF6] p-6 lg:border-b-0 lg:border-r">
                    <ScoreMark
                      score={{
                        value: executive.overall_score,
                        classification: executive.score_classification,
                        justification: executive.score_interpretation,
                        evidence: [],
                      }}
                      size="xl"
                      label="Overall performance"
                    />
                    <p className="mt-4 text-xs leading-5 text-[#6B726B]">
                      {executive.score_interpretation}
                    </p>
                  </div>
                  <div className="p-6">
                    <p className="text-base leading-8 text-[#2C3B33] sm:text-lg">
                      {executive.performance_narrative}
                    </p>
                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                      <FieldBlock label="Interviewer impression">
                        {executive.interviewer_impression}
                      </FieldBlock>
                      <FieldBlock label="Most important improvement">
                        {executive.most_important_improvement}
                      </FieldBlock>
                    </div>
                  </div>
                </div>
              </ReportCard>

              <div className="grid gap-4 md:grid-cols-2">
                <ReportCard className="p-5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#15966A]" />
                    <h3 className="text-sm font-semibold text-[#142235]">
                      Strengths supported by evidence
                    </h3>
                  </div>
                  <BulletList
                    items={executive.strengths}
                    tone="positive"
                    emptyLabel="No evidence-backed strength was identified."
                    className="mt-3"
                  />
                </ReportCard>
                <ReportCard className="p-5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-[#B7791F]" />
                    <h3 className="text-sm font-semibold text-[#142235]">
                      Critical weaknesses
                    </h3>
                  </div>
                  <BulletList
                    items={executive.critical_weaknesses}
                    tone="negative"
                    emptyLabel="No critical weakness was identified."
                    className="mt-3"
                  />
                </ReportCard>
              </div>

              <AvailabilityPanel report={report} />
            </ReportSection>

            <ReportSection
              id="competencies"
              letter="B"
              title="Competency Evaluation"
              description="Six interview competencies scored only where the recorded evidence supports a judgement. A missing score means the interview did not provide enough evidence, not that performance was average."
            >
              <div className="grid gap-4 xl:grid-cols-2">
                {report.competency_evaluations.map((competency) => (
                  <CompetencyCard
                    key={competency.key}
                    competency={competency}
                  />
                ))}
              </div>
            </ReportSection>

            <ReportSection
              id="questions"
              letter="C"
              title="Question-by-Question Analysis"
              description="Each recorded question is paired with the candidate answer and assessed against the interviewer expectation. Expand a question to inspect the reasoning and evidence."
            >
              {report.question_analyses.length === 0 ? (
                <EmptyState
                  title="No questions were recorded"
                  message="The interview transcript did not contain a question that could be paired with an answer."
                />
              ) : (
                <div className="space-y-3">
                  {report.question_analyses.map((analysis, index) => (
                    <QuestionAnalysisCard
                      key={analysis.question_number}
                      analysis={analysis}
                      defaultOpen={index === 0}
                    />
                  ))}
                </div>
              )}
            </ReportSection>

            <ReportSection
              id="mistakes"
              letter="D"
              title="Mistake Intelligence"
              description="Mistakes are listed only when a specific answer supports them. A repeated pattern is claimed only when it appears in at least two different questions."
            >
              <ReportCard className="p-5 sm:p-6">
                <p className="text-sm leading-7 text-[#3F4A43]">
                  {mistakes.summary}
                </p>
                {mistakes.positive_note && (
                  <div className="mt-4 rounded-xl border border-[#B9DCCB] bg-[#F1F8F4] px-4 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0E6B4B]">
                      What to preserve
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[#2C4B3C]">
                      {mistakes.positive_note}
                    </p>
                  </div>
                )}
              </ReportCard>

              {mistakes.mistakes.length === 0 ? (
                <EmptyState
                  title="No evidence-backed mistakes were identified"
                  message="This does not mean the interview was flawless. It means no clear error was supported strongly enough by the stored answers to report as a mistake."
                />
              ) : (
                <div className="space-y-4">
                  {mistakes.mistakes.map((mistake, index) => (
                    <MistakeCard
                      key={`${mistake.title}-${index}`}
                      mistake={mistake}
                    />
                  ))}
                </div>
              )}
            </ReportSection>

            <ReportSection
              id="communication"
              letter="E"
              title="Communication Analysis"
              description="Communication is assessed from the transcript only. Audio delivery is shown separately and is never inferred when no recording or timing data exists."
            >
              <ReportCard className="p-5 sm:p-6">
                <p className="text-sm leading-7 text-[#3F4A43]">
                  {communication.summary}
                </p>
              </ReportCard>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <MetricCard label="Clarity" metric={communication.clarity} />
                <MetricCard
                  label="Explanation structure"
                  metric={communication.explanation_structure}
                />
                <MetricCard
                  label="Repetition"
                  metric={communication.repetition}
                />
                <MetricCard
                  label="Filler words"
                  metric={communication.filler_words}
                />
                <MetricCard label="Relevance" metric={communication.relevance} />
                <MetricCard
                  label="Conciseness"
                  metric={communication.conciseness}
                />
              </div>

              <AudioPanel communication={communication} />
            </ReportSection>

            <ReportSection
              id="problem-solving"
              letter="F"
              title="Problem-Solving & Code Analysis"
              description="Code is reviewed only from submissions that were actually stored. Execution output, complexity, and quality are reported as recorded, not assumed."
            >
              {problemSolving.submissions.length === 0 ? (
                <EmptyState
                  title="Code-based problem-solving was not evaluated"
                  message={
                    problemSolving.missing_data_note ||
                    problemSolving.summary
                  }
                />
              ) : (
                <div className="space-y-4">
                  <ReportCard className="p-5">
                    <p className="text-sm leading-7 text-[#3F4A43]">
                      {problemSolving.summary}
                    </p>
                  </ReportCard>
                  {problemSolving.submissions.map((submission) => (
                    <CodeSubmissionCard
                      key={submission.submission_index}
                      submission={submission}
                    />
                  ))}
                </div>
              )}
            </ReportSection>

            <ReportSection
              id="answer-comparison"
              letter="G"
              title="Ideal Answer Comparison"
              description="Selected answers are shown next to an improved version and an interview-level excellent answer, with the specific differences that matter."
            >
              {report.ideal_answer_comparisons.length === 0 ? (
                <EmptyState
                  title="No comparison was selected"
                  message="An ideal-answer comparison requires a recorded candidate answer and an evidence-backed expectation for the same question."
                />
              ) : (
                <div className="space-y-5">
                  {report.ideal_answer_comparisons.map((comparison) => (
                    <ReportCard
                      key={comparison.question_number}
                      className="p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142235] font-mono text-xs font-semibold text-white">
                          {String(comparison.question_number).padStart(2, '0')}
                        </span>
                        <h3 className="text-base font-semibold text-[#142235]">
                          Question {comparison.question_number}
                        </h3>
                        <Pill tone="navy" className="ml-auto">
                          Side-by-side
                        </Pill>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-[#5D665F]">
                        {comparison.selection_reason}
                      </p>

                      <div className="mt-5 grid gap-4 xl:grid-cols-3">
                        <FieldBlock label="Your answer">
                          <div className="h-full whitespace-pre-wrap rounded-xl border border-[#E3E1D8] bg-[#F8F8F5] p-3">
                            {comparison.original_answer}
                          </div>
                        </FieldBlock>
                        <FieldBlock label="Improved version">
                          <div className="h-full whitespace-pre-wrap rounded-xl border border-[#EAD9B5] bg-[#FDF9EF] p-3">
                            {comparison.improved_answer}
                          </div>
                        </FieldBlock>
                        <FieldBlock label="Excellent answer">
                          <div className="h-full whitespace-pre-wrap rounded-xl border border-[#B9DCCB] bg-[#F3FAF6] p-3">
                            {comparison.excellent_answer}
                          </div>
                        </FieldBlock>
                      </div>

                      <div className="mt-5 border-t border-[#ECEAE2] pt-4">
                        <FieldBlock label="Why the excellent answer is stronger">
                          <BulletList
                            items={comparison.why_excellent_is_better}
                            tone="missing"
                            emptyLabel="No specific difference was recorded."
                          />
                        </FieldBlock>
                      </div>
                    </ReportCard>
                  ))}
                </div>
              )}
            </ReportSection>

            <ReportSection
              id="roadmap"
              letter="H"
              title="Personalized Learning Roadmap"
              description="A short plan built directly from the gaps in this interview. It prioritizes a small number of high-leverage improvements instead of a generic study list."
            >
              <ReportCard className="p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#15966A]" />
                  <p className="text-sm leading-7 text-[#3F4A43]">
                    {roadmap.summary}
                  </p>
                </div>
              </ReportCard>

              {roadmap.top_priorities.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#7A8178]">
                    Top priorities
                  </h3>
                  <div className="mt-3 space-y-3">
                    {roadmap.top_priorities.map((priority) => (
                      <ReportCard
                        key={`${priority.rank}-${priority.weakness}`}
                        className="p-5"
                      >
                        <div className="flex items-start gap-4">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B9DCCB] bg-[#F1F8F4] text-sm font-semibold text-[#0E6B4B]">
                            {priority.rank}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-base font-semibold leading-6 text-[#142235]">
                                {priority.weakness}
                              </h4>
                              {priority.evidence_question_numbers.length >
                                0 && (
                                <Pill tone="navy">
                                  {questionRefs(
                                    priority.evidence_question_numbers
                                  )}
                                </Pill>
                              )}
                              {priority.competency_keys.map((key) => (
                                <Pill key={key} tone="slate">
                                  {humanize(key)}
                                </Pill>
                              ))}
                            </div>
                            <div className="mt-3 grid gap-3 md:grid-cols-2">
                              <FieldBlock label="Why this comes first">
                                {priority.why_priority}
                              </FieldBlock>
                              <FieldBlock label="Action">
                                {priority.action}
                              </FieldBlock>
                            </div>
                          </div>
                        </div>
                      </ReportCard>
                    ))}
                  </div>
                </div>
              )}

              {(roadmap.concepts_to_study.length > 0 ||
                roadmap.practical_exercises.length > 0) && (
                <div className="grid gap-4 xl:grid-cols-2">
                  {roadmap.concepts_to_study.length > 0 && (
                    <ReportCard className="p-5">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-[#15966A]" />
                        <h3 className="text-sm font-semibold text-[#142235]">
                          Concepts to study
                        </h3>
                      </div>
                      <div className="mt-4 space-y-3">
                        {roadmap.concepts_to_study.map((concept, index) => (
                          <div
                            key={`${concept.concept}-${index}`}
                            className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-3"
                          >
                            <p className="text-sm font-semibold text-[#142235]">
                              {concept.concept}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-[#5D665F]">
                              {concept.why_it_matters}
                            </p>
                            {concept.evidence_question_numbers.length > 0 && (
                              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A8178]">
                                {questionRefs(
                                  concept.evidence_question_numbers
                                )}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </ReportCard>
                  )}

                  {roadmap.practical_exercises.length > 0 && (
                    <ReportCard className="p-5">
                      <div className="flex items-center gap-2">
                        <Code2 className="h-4 w-4 text-[#15966A]" />
                        <h3 className="text-sm font-semibold text-[#142235]">
                          Practical exercises
                        </h3>
                      </div>
                      <div className="mt-4 space-y-3">
                        {roadmap.practical_exercises.map((exercise, index) => (
                          <div
                            key={`${exercise.title}-${index}`}
                            className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-3"
                          >
                            <p className="text-sm font-semibold text-[#142235]">
                              {exercise.title}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-[#5D665F]">
                              {exercise.instructions}
                            </p>
                            {exercise.success_criteria && (
                              <p className="mt-2 text-xs leading-5 text-[#6B726B]">
                                <span className="font-semibold text-[#3F4A43]">
                                  Success criteria:
                                </span>{' '}
                                {exercise.success_criteria}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </ReportCard>
                  )}
                </div>
              )}

              {roadmap.daily_plan.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#7A8178]">
                    Five-day practice plan
                  </h3>
                  <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-5 xl:gap-2">
                    {roadmap.daily_plan.map((day) => (
                      <ReportCard
                        key={day.day}
                        className="flex h-full flex-col p-4"
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#15966A]">
                          Day {day.day}
                        </p>
                        <h4 className="mt-2 text-sm font-semibold leading-6 text-[#142235]">
                          {day.focus}
                        </h4>
                        <div className="mt-3 flex-1">
                          <BulletList items={day.activities} />
                        </div>
                        <p className="mt-3 border-t border-[#ECEAE2] pt-3 text-xs leading-5 text-[#6B726B]">
                          {day.outcome}
                        </p>
                      </ReportCard>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 xl:grid-cols-2">
                {roadmap.revision_questions.length > 0 && (
                  <ReportCard className="p-5">
                    <h3 className="text-sm font-semibold text-[#142235]">
                      Revision questions
                    </h3>
                    <ol className="mt-3 space-y-2">
                      {roadmap.revision_questions.map((question, index) => (
                        <li
                          key={`${question}-${index}`}
                          className="flex items-start gap-3 text-sm leading-6 text-[#3F4A43]"
                        >
                          <span className="mt-0.5 font-mono text-[10px] text-[#15966A]">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          {question}
                        </li>
                      ))}
                    </ol>
                  </ReportCard>
                )}

                <ReportCard className="border-[#C7D1DC] bg-[#F1F5F8] p-5">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-[#273D55]" />
                    <h3 className="text-sm font-semibold text-[#142235]">
                      Next mock interview
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#3F4A43]">
                    {roadmap.next_mock_interview.focus}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Pill tone="navy">
                      {roadmap.next_mock_interview.format}
                    </Pill>
                    <Pill tone="slate">
                      {roadmap.next_mock_interview.duration_minutes} minutes
                    </Pill>
                  </div>
                  {roadmap.next_mock_interview.topics.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                        Topics
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[#3F4A43]">
                        {roadmap.next_mock_interview.topics.join(' · ')}
                      </p>
                    </div>
                  )}
                  {roadmap.next_mock_interview.success_criteria.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                        Success criteria
                      </p>
                      <BulletList
                        items={roadmap.next_mock_interview.success_criteria}
                        className="mt-2"
                      />
                    </div>
                  )}
                </ReportCard>
              </div>
            </ReportSection>

            <ReportSection
              id="verdict"
              letter="I"
              title="Final Interviewer Verdict"
              description="A practice assessment drawn from the evidence in this interview. It is not a hiring decision and does not predict employment outcomes."
            >
              <ReportCard className="p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#15966A]" />
                  <div>
                    <h3 className="text-base font-semibold text-[#142235]">
                      Candidate profile
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-[#3F4A43]">
                      {report.interviewer_verdict.candidate_profile}
                    </p>
                  </div>
                </div>
              </ReportCard>

              <div className="grid gap-4 md:grid-cols-2">
                <ReportCard className="p-5">
                  <Pill tone="navy">Technical readiness</Pill>
                  <p className="mt-3 text-sm leading-7 text-[#3F4A43]">
                    {report.interviewer_verdict.technical_readiness}
                  </p>
                </ReportCard>
                <ReportCard className="p-5">
                  <Pill tone="navy">Communication readiness</Pill>
                  <p className="mt-3 text-sm leading-7 text-[#3F4A43]">
                    {report.interviewer_verdict.communication_readiness}
                  </p>
                </ReportCard>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <ReportCard className="p-5">
                  <h3 className="text-sm font-semibold text-[#142235]">
                    Strongest qualities
                  </h3>
                  <BulletList
                    items={report.interviewer_verdict.strongest_qualities}
                    tone="positive"
                    emptyLabel="No strongest quality was supported by the evidence."
                    className="mt-3"
                  />
                </ReportCard>
                <ReportCard className="p-5">
                  <h3 className="text-sm font-semibold text-[#142235]">
                    Biggest limitations
                  </h3>
                  <BulletList
                    items={report.interviewer_verdict.biggest_limitations}
                    tone="negative"
                    emptyLabel="No major limitation was supported by the evidence."
                    className="mt-3"
                  />
                </ReportCard>
              </div>

              <ReportCard className="p-5 sm:p-6">
                <h3 className="text-sm font-semibold text-[#142235]">
                  Recommended next steps
                </h3>
                <ol className="mt-3 space-y-3">
                  {report.interviewer_verdict.recommended_next_steps.map(
                    (step, index) => (
                      <li
                        key={`${step}-${index}`}
                        className="flex items-start gap-3 text-sm leading-6 text-[#3F4A43]"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#142235] text-[10px] font-semibold text-white">
                          {index + 1}
                        </span>
                        {step}
                      </li>
                    )
                  )}
                </ol>
              </ReportCard>

              <div className="rounded-2xl border border-[#D9DDD6] bg-[#F3F4F0] p-5 text-xs leading-6 text-[#5D665F]">
                {report.interviewer_verdict.limitations_note}
              </div>
            </ReportSection>

            <TranscriptAppendix transcript={transcript} />

            <footer className="report-section border-t border-[#DEDCD3] pt-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8178]">
                    Report generation
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#5D665F]">
                    {formatReportDateTime(report.generation.generated_at)} ·{' '}
                    {report.generation.model} ·{' '}
                    {report.generation.duration_seconds}s ·{' '}
                    {report.generation.llm_calls} analysis call
                    {report.generation.llm_calls === 1 ? '' : 's'}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#7A8178]">
                    {report.generation.evidence_coverage}
                  </p>
                </div>
                <Pill tone="slate">Schema {report.schema_version}</Pill>
              </div>

              {report.generation.warnings.length > 0 && (
                <div className="mt-4 rounded-xl border border-[#EAD9B5] bg-[#FBF3E2] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A5A00]">
                    Analysis notes
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {report.generation.warnings.map((warning, index) => (
                      <li
                        key={`${warning}-${index}`}
                        className="flex items-start gap-2 text-xs leading-5 text-[#6B623F]"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#B7791F]" />
                        {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
