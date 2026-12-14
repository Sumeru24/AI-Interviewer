'use client';

import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Code2,
  FileText,
  Loader2,
  MessageSquare,
  RefreshCw,
  VolumeX,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  Interview,
  InterviewReportEnvelope,
  ReportDataAvailability,
} from '@/lib/api/interviews';
import {
  Pill,
  ReportCard,
  formatReportDate,
} from './report-primitives';
import { TranscriptAppendix } from './interview-report-view';

interface InsufficientDetails {
  availability?: Partial<ReportDataAvailability>;
  notes?: string[];
  question_count?: number;
  answered_question_count?: number;
  substantive_answer_count?: number;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="intelligence-report min-h-full bg-[#F8F8F5] text-[#142235]">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </div>
    </div>
  );
}

function PrimaryAction({
  onClick,
  disabled,
  icon,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-full bg-[#142235] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D3046] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {icon}
      {children}
    </button>
  );
}

export function ReportLoadingState() {
  return (
    <Shell>
      <div className="animate-pulse space-y-5">
        <div className="h-48 rounded-3xl bg-[#E9E7DE]" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-24 rounded-2xl bg-white" />
          <div className="h-24 rounded-2xl bg-white" />
          <div className="h-24 rounded-2xl bg-white" />
        </div>
        <div className="h-64 rounded-2xl bg-white" />
        <div className="h-40 rounded-2xl bg-white" />
      </div>
    </Shell>
  );
}

export function ReportIntroState({
  interview,
  onGenerate,
  isStarting,
  error,
}: {
  interview: Interview;
  onGenerate: () => void;
  isStarting: boolean;
  error?: string | null;
}) {
  const messages = (interview.conversation_history ?? []).filter(
    (message) =>
      (message.role === 'user' || message.role === 'assistant') &&
      message.content?.trim()
  );
  const candidateMessages = messages.filter(
    (message) => message.role === 'user'
  ).length;

  return (
    <Shell>
      <ReportCard className="overflow-hidden">
        <div className="bg-[#142235] p-6 text-white sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9FE0C4]">
            Interview Intelligence Report
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            Turn this interview into a clear practice plan.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">
            The report analyses your recorded answers, the questions you were
            asked, and any submitted code. It will not invent scores, audio
            signals, or answers that were not stored.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                Interview
              </p>
              <p className="mt-1 text-sm font-semibold text-[#142235]">
                {interview.title}
              </p>
            </div>
            <div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                Completed
              </p>
              <p className="mt-1 text-sm font-semibold text-[#142235]">
                {formatReportDate(interview.completed_at)}
              </p>
            </div>
            <div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                Stored evidence
              </p>
              <p className="mt-1 text-sm font-semibold text-[#142235]">
                {messages.length} messages · {candidateMessages} from you
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#EAD9B5] bg-[#FBF3E2] p-4">
            <div className="flex items-start gap-2.5">
              <VolumeX className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5A00]" />
              <p className="text-xs leading-5 text-[#6B623F]">
                This interview did not store an audio recording or word-level
                timings. The report will evaluate communication from the
                transcript only and will mark speaking pace, pauses, and tone as
                not evaluated.
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#EBCFCC] bg-[#FBEDEC] p-4 text-sm leading-6 text-[#9B3732]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <PrimaryAction
              onClick={onGenerate}
              disabled={isStarting}
              icon={
                isStarting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4" />
                )
              }
            >
              {isStarting ? 'Starting analysis' : 'Generate intelligence report'}
            </PrimaryAction>
            <span className="text-xs leading-5 text-[#7A8178]">
              Generation runs in the background. You can stay on this page.
            </span>
          </div>
        </div>
      </ReportCard>

      <div className="mt-5">
        <TranscriptAppendix transcript={interview.conversation_history} />
      </div>
    </Shell>
  );
}

export function ReportGeneratingState({
  interview,
}: {
  interview?: Interview;
}) {
  return (
    <Shell>
      <ReportCard className="overflow-hidden">
        <div className="bg-[#142235] p-6 text-white sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9FE0C4]">
            Interview Intelligence Report
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            Building the report
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
            The analysis is working through the stored interview evidence. This
            page will update automatically when the report is ready.
          </p>
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#EDF7F2]">
              <Loader2 className="h-5 w-5 animate-spin text-[#0E6B4B]" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#142235]">
                Analysis in progress
              </p>
              <p className="mt-0.5 text-xs text-[#7A8178]">
                {interview?.title ?? 'This interview'}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: MessageSquare,
                title: 'Reading evidence',
                text: 'Pairing questions, answers, and code submissions.',
              },
              {
                icon: FileText,
                title: 'Evaluating performance',
                text: 'Scoring only what the transcript can support.',
              },
              {
                icon: ArrowRight,
                title: 'Writing the plan',
                text: 'Turning the gaps into a short practice roadmap.',
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"
              >
                <step.icon className="h-4 w-4 text-[#15966A]" />
                <p className="mt-3 text-sm font-semibold text-[#142235]">
                  {step.title}
                </p>
                <p className="mt-1 text-xs leading-5 text-[#6B726B]">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </ReportCard>
    </Shell>
  );
}

export function ReportInsufficientState({
  envelope,
  interview,
  onRegenerate,
  isRegenerating,
}: {
  envelope: InterviewReportEnvelope;
  interview?: Interview;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}) {
  const details = (envelope.details ?? {}) as InsufficientDetails;
  const availability = details.availability;
  const availabilityItems = [
    {
      label: 'Transcript',
      available: availability?.transcript_available,
      unavailable: 'Not available',
    },
    {
      label: 'Audio delivery',
      available: availability?.audio_available,
      unavailable: 'Not evaluated',
    },
    {
      label: 'Code submission',
      available: availability?.code_available,
      unavailable: 'Not evaluated',
    },
    {
      label: 'Resume',
      available: availability?.resume_available,
      unavailable: 'Not available',
    },
    {
      label: 'Job description',
      available: availability?.job_description_available,
      unavailable: 'Not provided',
    },
  ];

  return (
    <Shell>
      <ReportCard className="overflow-hidden">
        <div className="bg-[#142235] p-6 text-white sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9FE0C4]">
            Interview Intelligence Report
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            Not enough evidence for a reliable report
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">
            {envelope.message ||
              'There was not enough interview evidence to generate a report.'}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                Questions recorded
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235]">
                {details.question_count ?? '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                Answers recorded
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235]">
                {details.answered_question_count ?? '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                Substantive answers
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235]">
                {details.substantive_answer_count ?? '—'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {availabilityItems.map((item) => (
              <Pill
                key={item.label}
                tone={item.available ? 'emerald' : 'slate'}
              >
                {item.available
                  ? item.label
                  : `${item.label}: ${item.unavailable}`}
              </Pill>
            ))}
          </div>

          {details.notes && details.notes.length > 0 && (
            <div className="mt-5 rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]">
                Why the report is limited
              </p>
              <ul className="mt-2 space-y-1.5">
                {details.notes.map((note, index) => (
                  <li
                    key={`${note}-${index}`}
                    className="flex items-start gap-2 text-xs leading-5 text-[#5D665F]"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#B7791F]" />
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 rounded-xl border border-[#D9DDD6] bg-[#F3F4F0] p-4">
            <p className="text-xs leading-6 text-[#5D665F]">
              The report was not generated rather than inventing strengths,
              weaknesses, or scores. Complete a fuller interview with substantive
              answers to receive a scored report.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                disabled={isRegenerating}
                className="inline-flex items-center gap-2 rounded-full border border-[#C9C7BD] bg-white px-4 py-2 text-sm font-semibold text-[#273D55] transition hover:bg-[#FBFAF6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className={cn(
                    'h-4 w-4',
                    isRegenerating && 'animate-spin'
                  )}
                />
                {isRegenerating
                  ? 'Rebuilding'
                  : 'Rebuild from stored evidence'}
              </button>
            )}
            <Link
              href="/dashboard/interviews"
              className="inline-flex items-center gap-2 rounded-full bg-[#142235] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1D3046]"
            >
              Take another interview
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </ReportCard>

      {interview && (
        <div className="mt-5">
          <TranscriptAppendix transcript={interview.conversation_history} />
        </div>
      )}
    </Shell>
  );
}

export function ReportFailedState({
  envelope,
  onRetry,
  isRetrying,
}: {
  envelope: InterviewReportEnvelope;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <Shell>
      <ReportCard className="p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBEDEC] text-[#9B3732]">
            <AlertCircle className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#142235]">
              The report could not be generated
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5D665F]">
              {envelope.error ||
                'Report generation failed while analysing the interview. Your interview data is safe.'}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <PrimaryAction
            onClick={onRetry}
            disabled={isRetrying}
            icon={
              isRetrying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )
            }
          >
            {isRetrying ? 'Retrying' : 'Try again'}
          </PrimaryAction>
        </div>
      </ReportCard>
    </Shell>
  );
}

export function ReportFetchErrorState({
  error,
  onRetry,
}: {
  error: Error;
  onRetry: () => void;
}) {
  return (
    <Shell>
      <ReportCard className="p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBEDEC] text-[#9B3732]">
            <AlertCircle className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#142235]">
              Could not load the report
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5D665F]">
              {error.message ||
                'A network error occurred while loading the report.'}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <PrimaryAction
            onClick={onRetry}
            icon={<RefreshCw className="h-4 w-4" />}
          >
            Reload
          </PrimaryAction>
        </div>
      </ReportCard>
    </Shell>
  );
}
