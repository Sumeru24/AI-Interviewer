'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  CheckCircle2,
  Code2,
  FileText,
  Mic2,
  Sparkles,
  Target,
} from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth-store';
import { Button } from '@/components/ui/button';

const interviewModes = [
  {
    title: 'Technical interviews',
    description: 'Work through coding questions and explain the decisions behind your solution.',
    icon: Code2,
  },
  {
    title: 'Behavioral interviews',
    description: 'Practice structured answers grounded in your own experience and resume.',
    icon: BrainCircuit,
  },
  {
    title: 'Live voice practice',
    description: 'Answer out loud with an adaptive interviewer and build confidence under pressure.',
    icon: Mic2,
  },
];

const steps = [
  {
    number: '01',
    title: 'Prepare for your role',
    description: 'Add your resume and the role you are targeting to make each session more relevant.',
    icon: FileText,
    detail: 'Resume + role context',
  },
  {
    number: '02',
    title: 'Practice out loud',
    description: 'Meet realistic questions, follow-ups, and coding tasks in a focused practice session.',
    icon: Mic2,
    detail: 'Voice + coding sessions',
  },
  {
    number: '03',
    title: 'Review and improve',
    description: 'Get clear feedback on what worked and what to strengthen before the next round.',
    icon: Target,
    detail: 'Feedback you can use',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (isAuthenticated) return null;

  return (
    <div className="overflow-hidden bg-background">
      <section className="relative isolate">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_22%,rgba(107,143,112,.16),transparent_36%),radial-gradient(ellipse_at_12%_82%,rgba(232,222,193,.38),transparent_38%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-16 md:px-10 md:pb-28 md:pt-24 lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)] lg:gap-16">
          <div className="enter-up min-w-0">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-2 text-sm font-medium text-primary shadow-sm">
              <Sparkles className="h-4 w-4" />
              A calmer way to prepare
            </div>
            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.02] tracking-[-0.06em] md:text-7xl">
              Your next interview starts with practice.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground md:text-xl">
              Get ready with realistic AI interviews, useful feedback, and practice built around the role you want.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="h-12 px-6 shadow-[0_12px_30px_rgba(54,91,61,.18)]" asChild>
                <Link href="/register">
                  Start practicing <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-12 bg-card/70 px-6" asChild>
                <Link href="#how-it-works">See how it works</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Practice at your pace</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Feedback after each round</span>
            </div>
          </div>

          <div className="enter-up enter-up-delay-2 relative mx-auto w-full min-w-0 max-w-[620px]">
            <div className="absolute -left-8 top-12 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-8 right-4 h-40 w-40 rounded-full bg-amber-200/30 blur-3xl" />
            <div className="float-soft relative rounded-[28px] border border-border/80 bg-card/80 p-2.5 shadow-[0_32px_90px_rgba(39,53,39,.16)] backdrop-blur">
              <div className="overflow-hidden rounded-[21px] border border-border/80 bg-[#f7f7f1]">
                <div className="flex items-center justify-between border-b border-border/80 bg-white/80 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <BrainCircuit className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Practice session</p>
                      <p className="text-xs text-muted-foreground">Software engineer · Behavioral</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Ready
                  </span>
                </div>
                <div className="grid min-w-0 gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_180px]">
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[.15em] text-muted-foreground">Your interviewer</span>
                        <span className="text-xs text-muted-foreground">Question 03</span>
                      </div>
                      <p className="mt-4 text-lg font-medium leading-7 tracking-tight">
                        Tell me about a time you had to make a difficult trade-off.
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Take a moment to think. I’ll ask a follow-up about your decision.
                      </p>
                      <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#f3f4ed] p-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                          <Mic2 className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-medium">Your answer</p>
                          <div className="mt-2 flex h-3 items-center gap-1">
                            {[2, 4, 7, 5, 9, 6, 3, 8, 4, 7, 3, 6, 9, 4, 2, 5, 8, 4, 6, 3, 7, 2, 5, 8].map((height, index) => (
                              <span key={index} className="w-1 rounded-full bg-primary/55" style={{ height: `${height * 2}px` }} />
                            ))}
                          </div>
                        </div>
                        <span className="text-xs tabular-nums text-muted-foreground">00:42</span>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-primary/10 bg-primary/[.045] p-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">A helpful reminder</p>
                          <p className="mt-1 text-sm leading-6 text-muted-foreground">Set the context, explain your action, then share the outcome.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 sm:flex-col">
                    <div className="flex min-h-[130px] flex-1 flex-col justify-between rounded-2xl bg-[#1f2c21] p-4 text-white sm:flex-none">
                      <div className="flex items-center justify-between text-white/65">
                        <span className="text-xs">Session progress</span>
                        <span className="text-xs">03 / 08</span>
                      </div>
                      <div>
                        <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                          <div className="h-full w-[38%] rounded-full bg-emerald-300" />
                        </div>
                        <p className="text-sm font-medium">You’re finding your rhythm.</p>
                      </div>
                    </div>
                    <div className="flex min-h-[130px] flex-1 flex-col justify-between rounded-2xl border border-border/80 bg-white p-4 sm:flex-none">
                      <span className="text-xs text-muted-foreground">After your session</span>
                      <div>
                        <div className="flex items-center gap-2 text-primary">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="text-sm font-semibold">Personalized review</span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">Strengths, opportunities, and next steps.</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border/80 bg-white/70 px-5 py-3 text-xs text-muted-foreground">
                  <span>Example session preview</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Built for focused practice</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-[#f3f2ea]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-7 md:flex-row md:items-center md:justify-between md:px-10">
          <p className="text-sm font-medium text-muted-foreground">Practice for the format you’re facing</p>
          <div className="flex flex-wrap gap-2">
            {['Behavioral', 'Technical', 'System design', 'Voice practice', 'Resume-based'].map((item) => (
              <span key={item} className="rounded-full border border-border bg-background/80 px-3.5 py-2 text-xs font-medium text-foreground/75">{item}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">A little structure goes a long way</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] md:text-5xl">Prepare. Practice. Improve.</h2>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">One clear loop to help you walk into your next interview feeling more prepared.</p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <article key={step.number} className="group rounded-[24px] border border-border/80 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(39,53,39,.08)] md:p-7">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-primary">{step.number} <span className="text-muted-foreground/60">/ 03</span></span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/8 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-10 text-xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-muted-foreground">{step.description}</p>
                  <div className="mt-6 border-t border-border/70 pt-4 text-xs font-medium text-foreground/65">{step.detail}</div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-24 bg-[#f3f2ea] px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">Made for the whole round</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-.05em] md:text-5xl">A better kind of interview prep.</h2>
            <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">Build confidence by practicing the parts that matter: how you solve, explain, and learn.</p>
            <Button className="mt-7" variant="outline" asChild>
              <Link href="/register">Try a practice round <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {interviewModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <article key={mode.title} className="rounded-[22px] border border-border/80 bg-background p-6 md:p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-7 text-lg font-semibold">{mode.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{mode.description}</p>
                  <div className="mt-5 flex items-center gap-2 text-xs font-medium text-primary">
                    <CheckCircle2 className="h-4 w-4" /> Practice with useful feedback
                  </div>
                </article>
              );
            })}
            <article className="rounded-[22px] bg-[#1f2c21] p-6 text-white sm:col-span-2 md:p-7">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div className="max-w-lg">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h3 className="mt-7 text-lg font-semibold">Make your experience part of the prep</h3>
                  <p className="mt-2 text-sm leading-6 text-white/65">Add a resume and job description to give your practice more context, then review progress across sessions.</p>
                </div>
                <Link href="/register" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-200 transition-colors hover:text-white">
                  Get started <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="interview-types" className="scroll-mt-24 px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl rounded-[30px] bg-[#1f2c21] px-7 py-12 text-white md:px-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="text-sm font-medium text-emerald-200">Your next round is worth preparing for</p>
              <h2 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-.05em] md:text-5xl">Show up ready to talk about your best work.</h2>
              <p className="mt-4 max-w-xl leading-7 text-white/65">Start with one practice round. Keep what works, improve what doesn’t, and go again.</p>
            </div>
            <Button size="lg" className="h-12 bg-white px-6 text-[#1f2c21] hover:bg-white/90" asChild>
              <Link href="/register">Create your free account <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/70 bg-[#f3f2ea]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-10">
          <Link href="/" className="font-semibold tracking-tight text-foreground">InterviewAI</Link>
          <p>Practice with purpose. Interview with confidence.</p>
          <div className="flex gap-5">
            <Link href="/login" className="transition-colors hover:text-foreground">Sign in</Link>
            <Link href="/register" className="transition-colors hover:text-foreground">Get started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
