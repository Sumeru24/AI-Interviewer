'use client';

import type { ReactNode } from 'react';
import {
  CheckCircle2,
  MinusCircle,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  EvidenceCitation,
  MetricResult,
  ReportScore,
  ScoreBand,
} from '@/lib/api/interviews';

export type ReportTone =
  | 'emerald'
  | 'amber'
  | 'red'
  | 'slate'
  | 'navy'
  | 'sand';

const TONE_CLASSES: Record<ReportTone, string> = {
  emerald:
    'border-[#B9DCCB] bg-[#EDF7F2] text-[#0E6B4B]',
  amber:
    'border-[#EAD9B5] bg-[#FBF3E2] text-[#8A5A00]',
  red:
    'border-[#EBCFCC] bg-[#FBEDEC] text-[#9B3732]',
  slate:
    'border-[#D9DDD6] bg-[#F3F4F0] text-[#5D665F]',
  navy:
    'border-[#C7D1DC] bg-[#EDF1F5] text-[#273D55]',
  sand:
    'border-[#E4E0D2] bg-[#FAF7ED] text-[#6B623F]',
};

const BAND_TONE: Record<ScoreBand, ReportTone> = {
  Exceptional: 'emerald',
  Strong: 'emerald',
  Competent: 'navy',
  Developing: 'amber',
  'Needs focused practice': 'red',
  'Insufficient evidence': 'slate',
};

const STATUS_TONE: Record<string, ReportTone> = {
  correct: 'emerald',
  evaluated: 'emerald',
  complete: 'emerald',
  partially_correct: 'amber',
  open_ended: 'navy',
  limited: 'amber',
  incorrect: 'red',
  no_answer: 'red',
  not_evaluated: 'slate',
  insufficient_evidence: 'slate',
  not_available: 'slate',
  unavailable: 'slate',
};

export function pillToneForBand(band: ScoreBand): ReportTone {
  return BAND_TONE[band] ?? 'slate';
}

export function pillToneForStatus(status: string): ReportTone {
  return STATUS_TONE[status] ?? 'slate';
}

export function Pill({
  tone = 'slate',
  className,
  children,
}: {
  tone?: ReportTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.09em]',
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function ScoreMark({
  score,
  size = 'md',
  label,
}: {
  score: ReportScore;
  size?: 'sm' | 'md' | 'xl';
  label?: string;
}) {
  const value = score.value;
  const tone = pillToneForBand(score.classification);
  const valueClass =
    tone === 'emerald'
      ? 'text-[#0E6B4B]'
      : tone === 'amber'
        ? 'text-[#8A5A00]'
        : tone === 'red'
          ? 'text-[#9B3732]'
          : tone === 'navy'
            ? 'text-[#273D55]'
            : 'text-[#7A8178]';
  const sizes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    xl: 'text-6xl sm:text-7xl',
  };

  return (
    <div>
      <div className={cn('flex items-baseline gap-1.5', valueClass)}>
        <span
          className={cn(
            'font-semibold leading-none tracking-[-0.06em] tabular-nums',
            sizes[size]
          )}
        >
          {value ?? '—'}
        </span>
        {value !== null ? (
          <span className="text-sm font-medium text-[#7A8178]">/100</span>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7A8178]">
            Not scored
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Pill tone={tone}>{score.classification}</Pill>
        {label && (
          <span className="text-xs font-medium text-[#7A8178]">{label}</span>
        )}
      </div>
    </div>
  );
}

export function EvidenceList({
  evidence,
  emptyLabel,
  maxItems = 4,
}: {
  evidence: EvidenceCitation[];
  emptyLabel?: string;
  maxItems?: number;
}) {
  if (!evidence.length) {
    return emptyLabel ? (
      <p className="text-sm leading-6 text-[#7A8178]">{emptyLabel}</p>
    ) : null;
  }

  return (
    <div className="space-y-2.5">
      {evidence.slice(0, maxItems).map((citation, index) => (
        <blockquote
          key={`${citation.quote}-${index}`}
          className="rounded-r-xl border-l-2 border-[#15966A]/45 bg-[#F6F8F5] px-3 py-2.5 text-sm leading-6 text-[#3F4A43]"
        >
          <span className="whitespace-pre-wrap">
            &ldquo;{citation.quote}&rdquo;
          </span>
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.13em] text-[#7A8178]">
            {citation.source.replaceAll('_', ' ')}
            {citation.question_number
              ? ` · Question ${citation.question_number}`
              : ''}
          </span>
        </blockquote>
      ))}
    </div>
  );
}

export function MetricCard({
  label,
  metric,
}: {
  label: string;
  metric: MetricResult;
}) {
  const tone = pillToneForStatus(metric.status);
  return (
    <ReportCard className="flex h-full flex-col p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold tracking-[-0.01em] text-[#142235]">
          {label}
        </h3>
        <Pill tone={tone}>
          {metric.status.replaceAll('_', ' ')}
        </Pill>
      </div>
      <p className="mt-3 flex-1 text-sm leading-6 text-[#4B564F]">
        {metric.assessment}
      </p>
      {metric.details && (
        <p className="mt-3 rounded-lg bg-[#F8F8F5] px-3 py-2 text-xs leading-5 text-[#6B726B]">
          {metric.details}
        </p>
      )}
      {metric.evidence.length > 0 && (
        <div className="mt-4 border-t border-[#ECEAE2] pt-3">
          <EvidenceList evidence={metric.evidence} maxItems={2} />
        </div>
      )}
    </ReportCard>
  );
}

export function BulletList({
  items,
  tone = 'neutral',
  emptyLabel,
  className,
}: {
  items: string[];
  tone?: 'positive' | 'negative' | 'missing' | 'neutral';
  emptyLabel?: string;
  className?: string;
}) {
  if (!items.length) {
    return emptyLabel ? (
      <p className={cn('text-sm leading-6 text-[#7A8178]', className)}>
        {emptyLabel}
      </p>
    ) : null;
  }

  const Icon =
    tone === 'positive'
      ? CheckCircle2
      : tone === 'negative'
        ? XCircle
        : tone === 'missing'
          ? MinusCircle
          : null;

  const iconClass =
    tone === 'positive'
      ? 'text-[#15966A]'
      : tone === 'negative'
        ? 'text-[#A33A35]'
        : tone === 'missing'
          ? 'text-[#B7791F]'
          : 'text-[#8A9189]';

  return (
    <ul className={cn('space-y-2', className)}>
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-start gap-2 text-sm leading-6 text-[#3F4A43]"
        >
          {Icon ? (
            <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconClass)} />
          ) : (
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#15966A]" />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ReportCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'report-card rounded-2xl border border-[#DEDCD3] bg-white',
        className
      )}
    >
      {children}
    </div>
  );
}

export function FieldBlock({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h4 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8178]">
        {label}
      </h4>
      <div className="mt-2 text-sm leading-7 text-[#334039]">{children}</div>
    </div>
  );
}

export function ReportSection({
  id,
  letter,
  title,
  description,
  children,
}: {
  id: string;
  letter: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="report-section scroll-mt-8">
      <div className="mb-6 border-b border-[#DEDCD3] pb-5">
        <div className="flex items-start gap-4">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#142235]/15 bg-white font-mono text-sm font-semibold text-[#15966A]">
            {letter}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7A8178]">
              Section {letter}
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235] sm:text-3xl">
              {title}
            </h2>
            {description && (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[#5D665F]">
                {description}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function EmptyState({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D8D6CC] bg-[#FBFAF6] p-6">
      <h3 className="text-base font-semibold text-[#142235]">{title}</h3>
      <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#5D665F]">
        {message}
      </p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function formatReportDate(value?: string | null): string {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatReportDateTime(value?: string | null): string {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
