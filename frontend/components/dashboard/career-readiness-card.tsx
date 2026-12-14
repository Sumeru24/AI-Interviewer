'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleAlert,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type {
  Interview,
  InterviewIntelligenceReport,
  InterviewReportEnvelope,
} from '@/lib/api/interviews';

interface CareerReadinessCardProps {
  interview?: Interview;
  report?: InterviewReportEnvelope;
  isLoading: boolean;
  error: Error | null;
  historyError: boolean;
  onRetry: () => void;
  onRetryHistory: () => void;
}

function ReportUnavailable({
  interview,
  status,
  message,
}: {
  interview: Interview;
  status: InterviewReportEnvelope['status'];
  message?: string | null;
}) {
  const isGenerating = status === 'generating';
  const isFailed = status === 'failed';

  return (
    <div className="rounded-2xl border border-border/80 bg-muted/35 p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {isGenerating ? (
            <RefreshCw className="h-5 w-5 animate-spin" />
          ) : isFailed || status === 'insufficient_data' ? (
            <CircleAlert className="h-5 w-5" />
          ) : (
            <Sparkles className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            {isGenerating
              ? 'Your assessment is being prepared'
              : isFailed
                ? 'Your latest assessment needs attention'
                : status === 'insufficient_data'
                  ? 'There isn’t enough interview evidence yet'
                  : 'Your AI assessment is not ready yet'}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {message ||
              (isGenerating
                ? 'This card will update when the saved report is ready.'
                : 'Open your latest completed interview to review its feedback and report status.')}
          </p>
          <Button variant="link" className="mt-2 h-auto p-0" asChild>
            <Link href={`/dashboard/interviews/${interview.id}`}>
              View latest interview <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function ReadyAssessment({
  interview,
  report,
}: {
  interview: Interview;
  report: InterviewIntelligenceReport;
}) {
  const summary = report.executive_summary;
  const verdict = report.interviewer_verdict;
  const priorities = report.learning_roadmap.top_priorities;
  const firstPriority = priorities[0];
  const skillGaps = [...report.competency_evaluations]
    .filter((item) => item.score.value !== null)
    .sort((a, b) => (a.score.value ?? 0) - (b.score.value ?? 0))
    .slice(0, 3);
  const weakestCompetency = [...report.competency_evaluations]
    .filter((item) => item.score.value !== null)
    .sort((a, b) => (a.score.value ?? 0) - (b.score.value ?? 0))[0];
  const repeatedMistakes = report.mistake_intelligence.mistakes
    .filter((mistake) => mistake.recurrence === 'repeated')
    .slice(0, 2);
  const answerIssues = report.question_analyses
    .filter((answer) => answer.answer_status === 'incorrect' || answer.answer_status === 'partially_correct')
    .slice(0, 2);
  const studyTopics = report.learning_roadmap.concepts_to_study.slice(0, 3);
  const dayOne = report.learning_roadmap.daily_plan[0];
  const nextMock = report.learning_roadmap.next_mock_interview;
  const targetRole = report.candidate.target_role || interview.title;
  const strengths = summary.strengths.slice(0, 2);

  return (
    <div className="grid gap-4 lg:grid-cols-[.85fr_1.15fr]">
      <div className="rounded-2xl border border-primary/10 bg-primary/[.045] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.15em] text-primary">
              Latest completed round
            </p>
            <h3 className="mt-2 text-lg font-semibold tracking-tight">{targetRole}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{interview.title}</p>
          </div>
          <Badge variant="outline" className="border-primary/20 bg-background text-primary">
            {summary.score_classification}
          </Badge>
        </div>

        <div className="mt-6 flex items-end gap-2">
          <span className="text-4xl font-semibold leading-none tracking-tight tabular-nums">
            {summary.overall_score ?? '—'}
          </span>
          {summary.overall_score !== null && (
            <span className="pb-1 text-sm text-muted-foreground">/ 100</span>
          )}
          <span className="pb-1 text-xs text-muted-foreground">session score</span>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {summary.score_interpretation}
        </p>

        <div className="mt-5 grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Technical readiness</p>
            <p className="mt-1 text-sm leading-5">{verdict.technical_readiness}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Communication readiness</p>
            <p className="mt-1 text-sm leading-5">{verdict.communication_readiness}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border/80 p-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">What’s working</h3>
          </div>
          {strengths.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {strengths.map((strength, index) => (
                <li key={`${strength}-${index}`} className="text-sm leading-5 text-muted-foreground">
                  {strength}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm leading-5 text-muted-foreground">
              Strengths were not included in this report.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border/80 p-5">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Focus next</h3>
          </div>
          <p className="mt-3 text-sm font-medium">
            {firstPriority?.weakness || weakestCompetency?.label || summary.most_important_improvement}
          </p>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            {firstPriority?.action ||
              weakestCompetency?.improvement_advice[0] ||
              summary.most_important_improvement}
          </p>
          {firstPriority?.why_priority && (
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Why this matters: {firstPriority.why_priority}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border/80 p-5 sm:col-span-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Skill gaps from this round</h3>
          </div>
          {skillGaps.length > 0 ? (
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {skillGaps.map((gap) => (
                <div key={gap.key} className="rounded-xl bg-muted/35 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{gap.label}</p>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {gap.score.value}/100
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">{gap.why_it_matters}</p>
                  {gap.improvement_advice[0] && (
                    <p className="mt-2 border-t border-border/70 pt-2 text-xs leading-5">
                      Try: {gap.improvement_advice[0]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm leading-5 text-muted-foreground">
              This report did not have enough scored competency evidence to identify skill gaps.
            </p>
          )}
          {repeatedMistakes.length > 0 && (
            <div className="mt-4 border-t border-border/70 pt-3">
              <p className="text-xs font-semibold uppercase tracking-[.12em] text-muted-foreground">
                Repeated pattern
              </p>
              {repeatedMistakes.map((mistake) => (
                <p key={mistake.title} className="mt-2 text-sm leading-5 text-muted-foreground">
                  <span className="font-medium text-foreground">{mistake.title}:</span>{' '}
                  {mistake.root_cause} {mistake.prevention}
                </p>
              ))}
            </div>
          )}
          {answerIssues.length > 0 && (
            <div className="mt-4 border-t border-border/70 pt-3">
              <p className="text-xs font-semibold uppercase tracking-[.12em] text-muted-foreground">
                Answers to revisit
              </p>
              {answerIssues.map((answer) => (
                <p key={answer.question_number} className="mt-2 text-sm leading-5 text-muted-foreground">
                  <span className="font-medium text-foreground">Q{answer.question_number}: {answer.question}</span>
                  <span className="mt-1 block">{answer.correctness_explanation}</span>
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border/80 p-5 sm:col-span-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Your next learning step</h3>
          </div>
          {dayOne ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
              <div>
                <p className="text-sm font-medium">{dayOne.focus}</p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  {dayOne.activities.slice(0, 2).join(' · ')}
                </p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Goal: {dayOne.outcome}
                </p>
              </div>
              <Badge variant="secondary" className="w-fit">
                Day {dayOne.day}
              </Badge>
            </div>
          ) : report.learning_roadmap.concepts_to_study.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {report.learning_roadmap.concepts_to_study.slice(0, 3).map((concept) => (
                <li key={concept.concept} className="text-sm leading-5 text-muted-foreground">
                  <span className="font-medium text-foreground">{concept.concept}:</span>{' '}
                  {concept.why_it_matters}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm leading-5 text-muted-foreground">
              No learning steps were included in this report.
            </p>
          )}
          {studyTopics.length > 0 && (
            <div className="mt-4 border-t border-border/70 pt-3">
              <p className="text-xs font-semibold uppercase tracking-[.12em] text-muted-foreground">
                Topics to revise
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {studyTopics.map((topic) => (
                  <Badge key={topic.concept} variant="secondary">{topic.concept}</Badge>
                ))}
              </div>
            </div>
          )}
          {report.learning_roadmap.revision_questions[0] && (
            <p className="mt-3 flex items-start gap-2 border-t border-border/70 pt-3 text-sm leading-5 text-muted-foreground">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Practice question: {report.learning_roadmap.revision_questions[0]}
            </p>
          )}
          {nextMock.focus && (
            <div className="mt-3 border-t border-border/70 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium">Next mock: {nextMock.focus}</span>
                <span className="text-muted-foreground">
                  {nextMock.format} · {nextMock.duration_minutes} min
                </span>
              </div>
              {nextMock.success_criteria.length > 0 && (
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Target: {nextMock.success_criteria.slice(0, 2).join(' · ')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CareerReadinessCard({
  interview,
  report,
  isLoading,
  error,
  historyError,
  onRetry,
  onRetryHistory,
}: CareerReadinessCardProps) {
  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[.16em]">AI career readiness</span>
          </div>
          <CardTitle className="text-xl tracking-tight">Your coach’s latest insights</CardTitle>
          <CardDescription className="mt-1">
            Grounded in your saved interview report and recorded answers.
          </CardDescription>
        </div>
        {interview && (
          <Button variant="outline" size="sm" className="shrink-0" asChild>
            <Link href={`/dashboard/interviews/${interview.id}`}>
              Full report <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <CircleAlert className="h-4 w-4" />
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>Couldn’t load your latest assessment. Your interview history is still available.</span>
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="h-4 w-4" /> Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : !interview && historyError ? (
          <Alert variant="destructive">
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>Interview history couldn’t be loaded, so readiness insights are unavailable.</span>
              <Button variant="outline" size="sm" onClick={onRetryHistory}>
                <RefreshCw className="h-4 w-4" /> Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : !interview ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/25 px-5 py-8 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-primary/70" />
            <p className="mt-3 font-medium">Your first round is the starting point</p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
              Complete an interview to get a report-based readiness snapshot, skill gaps, and a learning plan.
            </p>
            <Button className="mt-4" asChild>
              <Link href="/dashboard/interviews">Start an interview</Link>
            </Button>
          </div>
        ) : report?.status === 'ready' && report.report ? (
          <ReadyAssessment interview={interview} report={report.report} />
        ) : (
          <ReportUnavailable
            interview={interview}
            status={report?.status ?? 'not_generated'}
            message={report?.message}
          />
        )}
      </CardContent>
    </Card>
  );
}
