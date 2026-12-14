'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/store/auth-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleHeader } from '@/components/ui/collapsible';
import { AlertCircle, ArrowRight, BarChart3, CheckCircle2, ChevronDown, Clock, FileText, MessageSquare, Target, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { resumesApi, Resume as ResumeRecord } from '@/lib/api/resumes';
import { interviewsApi, Interview, InterviewReportEnvelope } from '@/lib/api/interviews';
import { format } from 'date-fns';
import { SkillAveragesCard } from '@/components/analytics/skill-averages-card';
import { SkillProgressionChart } from '@/components/analytics/skill-progression-chart';
import { InterviewSkillCard } from '@/components/analytics/interview-skill-card';
import { SkillComparison } from '@/components/analytics/skill-comparison';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { CareerReadinessCard } from '@/components/dashboard/career-readiness-card';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [isStatsOpen, setIsStatsOpen] = useState(false); // Collapsed by default
  const [selectedInterviewIds, setSelectedInterviewIds] = useState<number[]>([]);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const {
    data: resumes,
    isLoading: resumesLoading,
    isError: resumesError,
    refetch: refetchResumes,
  } = useQuery<ResumeRecord[]>({
    queryKey: ['resumes'],
    queryFn: () => resumesApi.list(),
  });

  const {
    data: interviews,
    isLoading: interviewsLoading,
    isError: interviewsError,
    refetch: refetchInterviews,
  } = useQuery<Interview[]>({
    queryKey: ['interviews'],
    queryFn: () => interviewsApi.list(),
  });

  const completedInterviews = (interviews ?? [])
    .filter((interview) => interview.status === 'completed')
    .sort((a, b) => {
      const aDate = Date.parse(a.completed_at || a.created_at);
      const bDate = Date.parse(b.completed_at || b.created_at);
      return bDate - aDate;
    });
  const inProgressInterviews = interviews?.filter((interview) => interview.status === 'in_progress') || [];
  const latestCompletedInterview = completedInterviews[0];
  const recentInterviews = [...(interviews ?? [])]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 5);

  const {
    data: latestReport,
    isLoading: reportLoading,
    error: reportError,
    refetch: refetchLatestReport,
  } = useQuery<InterviewReportEnvelope>({
    queryKey: ['interview-report', latestCompletedInterview?.id],
    queryFn: () => interviewsApi.getReport(latestCompletedInterview!.id),
    enabled: Boolean(latestCompletedInterview),
    staleTime: 30_000,
    refetchInterval: (query) =>
      query.state.data?.status === 'generating' ? 3000 : false,
  });

  const {
    data: skillProgression,
    isLoading: progressionLoading,
    isError: progressionError,
    refetch: refetchProgression,
  } = useQuery({
    queryKey: ['skill-progression'],
    queryFn: () => interviewsApi.getSkillProgression(),
    enabled: completedInterviews.length > 0,
  });

  const {
    data: skillAverages,
    isLoading: averagesLoading,
    isError: averagesError,
    refetch: refetchAverages,
  } = useQuery({
    queryKey: ['skill-averages'],
    queryFn: () => interviewsApi.getSkillAverages(),
    enabled: completedInterviews.length > 0,
  });

  const { data: skillComparison, isLoading: comparisonLoading } = useQuery({
    queryKey: ['skill-comparison', selectedInterviewIds],
    queryFn: () => interviewsApi.compareSkillInterviews(selectedInterviewIds),
    enabled: selectedInterviewIds.length >= 2,
  });

  const totalTurns = interviews?.reduce((sum, i) => sum + i.turn_count, 0) || 0;
  const avgTurns = interviews && interviews.length > 0 
    ? Math.round(totalTurns / interviews.length) 
    : 0;

  const scoredInterviews = completedInterviews
    .map((interview) => ({
      interview,
      score: interview.feedback?.overall_score,
      date: Date.parse(interview.completed_at || interview.created_at),
    }))
    .filter(
      (item): item is { interview: Interview; score: number; date: number } =>
        typeof item.score === 'number' && Number.isFinite(item.score) && Number.isFinite(item.date)
    )
    .sort((a, b) => a.date - b.date);
  const avgScore = scoredInterviews.length > 0
    ? scoredInterviews.reduce((sum, item) => sum + item.score, 0) / scoredInterviews.length
    : null;
  const scoreChange = scoredInterviews.length > 1
    ? Math.round((scoredInterviews[scoredInterviews.length - 1].score - scoredInterviews[0].score) * 100)
    : null;

  const practiceMinutes = completedInterviews.reduce((total, interview) => {
    if (!interview.started_at || !interview.completed_at) return total;
    const startedAt = Date.parse(interview.started_at);
    const completedAt = Date.parse(interview.completed_at);
    if (!Number.isFinite(startedAt) || !Number.isFinite(completedAt) || completedAt < startedAt) {
      return total;
    }
    return total + (completedAt - startedAt) / 60_000;
  }, 0);
  const hasTimedSessions = completedInterviews.some(
    (interview) => interview.started_at && interview.completed_at
      && Date.parse(interview.completed_at) >= Date.parse(interview.started_at)
  );
  const practiceTime = practiceMinutes >= 60
    ? `${(practiceMinutes / 60).toFixed(1)} h`
    : hasTimedSessions
      ? `${Math.round(practiceMinutes)} min`
      : '—';

  const activePracticeWeeks = now === null ? 0 : new Set(
    completedInterviews
      .map((interview) => Date.parse(interview.completed_at || interview.created_at))
      .filter((date) => Number.isFinite(date) && date <= now && now - date < 28 * 24 * 60 * 60 * 1000)
      .map((date) => Math.floor((now - date) / (7 * 24 * 60 * 60 * 1000)))
  ).size;

  // Stats for collapsible section
  const stats = [
    {
      title: 'Total Interviews',
      value: interviewsError ? '—' : interviews?.length || 0,
      icon: MessageSquare,
      description: 'All time',
    },
    {
      title: 'Completed',
      value: interviewsError ? '—' : completedInterviews.length,
      icon: CheckCircle2,
      description: 'Finished interviews',
    },
    {
      title: 'In Progress',
      value: interviewsError ? '—' : inProgressInterviews.length,
      icon: Clock,
      description: 'Active sessions',
    },
    {
      title: 'Average Score',
      value: avgScore === null ? '—' : `${Math.round(avgScore * 100)}%`,
      icon: Target,
      description: 'Based on completed',
    },
    {
      title: 'Total Turns',
      value: interviewsError ? '—' : totalTurns,
      icon: TrendingUp,
      description: 'Conversation turns',
    },
    {
      title: 'Avg Turns',
      value: interviewsError ? '—' : avgTurns,
      icon: BarChart3,
      description: 'Per interview',
    },
  ];

  const performanceMetrics = [
    {
      label: 'Completed rounds',
      value: interviewsLoading ? null : interviewsError ? '—' : completedInterviews.length.toString(),
      detail: interviewsError ? 'Interview history unavailable' : 'Practice interviews',
    },
    {
      label: 'Average score',
      value: interviewsLoading ? null : interviewsError || avgScore === null ? '—' : `${Math.round(avgScore * 100)}%`,
      detail: interviewsError ? 'Interview history unavailable' : scoredInterviews.length ? `${scoredInterviews.length} scored rounds` : 'No scored rounds yet',
    },
    {
      label: 'Improvement',
      value: interviewsLoading ? null : interviewsError || scoreChange === null ? '—' : `${scoreChange > 0 ? '+' : ''}${scoreChange} pp`,
      detail: interviewsError ? 'Interview history unavailable' : scoredInterviews.length > 1 ? 'Percentage-point change, first to latest' : 'Needs two scored rounds',
    },
    {
      label: 'Practice time',
      value: interviewsLoading ? null : interviewsError ? '—' : practiceTime,
      detail: interviewsError ? 'Interview history unavailable' : hasTimedSessions ? 'From recorded session times' : 'Timing not available yet',
    },
    {
      label: 'Consistency',
      value: interviewsLoading ? null : interviewsError ? '—' : `${activePracticeWeeks} / 4`,
      detail: interviewsError ? 'Interview history unavailable' : 'Active weeks in the last 28 days',
    },
  ];

  const toggleInterviewSelection = (interviewId: number) => {
    setSelectedInterviewIds(prev => {
      if (prev.includes(interviewId)) {
        return prev.filter(id => id !== interviewId);
      } else {
        if (prev.length >= 3) {
          return prev.slice(1).concat(interviewId);
        }
        return [...prev, interviewId];
      }
    });
  };

  const clearSelection = () => {
    setSelectedInterviewIds([]);
  };

  return (
    <div className="mx-auto max-w-7xl p-6 md:p-10 space-y-8">
      <div className="relative mb-8 overflow-hidden rounded-[28px] border border-border bg-[#172219] px-7 py-8 text-white md:px-9">
        <div className="aesthetic-grid absolute inset-0 opacity-30" />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Candidate workspace</p>
            <h1 className="enter-up text-3xl font-semibold tracking-tight md:text-5xl">
              Welcome back, {user?.full_name?.split(' ')[0] || 'User'}!
            </h1>
            <p className="mt-3 text-sm text-white/65 md:text-base">
              A little focused practice today can make your next interview feel more familiar.
            </p>
            {user?.email && (
              <p className="mt-2 text-xs text-white/45">{user.email}</p>
            )}
          </div>
          <div className="w-full rounded-2xl border border-white/10 bg-white/[.06] p-4 md:w-[270px]">
            <p className="text-xs font-medium text-white/55">YOUR NEXT STEP</p>
            <p className="mt-2 text-sm font-semibold text-white">Start a practice round</p>
            <p className="mt-1 text-xs leading-5 text-white/55">Choose a role and build momentum with one focused session.</p>
            <Button className="mt-4 w-full bg-white text-[#172219] hover:bg-white/90" asChild>
              <Link href="/dashboard/interviews">
                Start practicing
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              className="mt-1 w-full text-white/80 hover:bg-white/10 hover:text-white"
              asChild
            >
              <Link href="/resumes">
                <FileText className="h-4 w-4" />
                {resumesError
                  ? 'Open resume library'
                  : resumesLoading
                    ? 'Resume library'
                    : `${resumes?.length ?? 0} ${resumes?.length === 1 ? 'resume' : 'resumes'} · Manage`}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {(interviewsError || resumesError) && (
        <div className="grid gap-3 md:grid-cols-2">
          {interviewsError && (
            <Alert variant="destructive">
              <AlertDescription className="flex items-center justify-between gap-3">
                <span>Interview history couldn’t be loaded.</span>
                <Button size="sm" variant="outline" onClick={() => void refetchInterviews()}>Retry</Button>
              </AlertDescription>
            </Alert>
          )}
          {resumesError && (
            <Alert variant="destructive">
              <AlertDescription className="flex items-center justify-between gap-3">
                <span>Resume information couldn’t be loaded.</span>
                <Button size="sm" variant="outline" onClick={() => void refetchResumes()}>Retry</Button>
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      <Card className="border-border/80 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg tracking-tight">Performance overview</CardTitle>
          <CardDescription>
            Calculated from completed interviews and recorded session times. A dash means there isn’t enough data yet.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-y-5 md:grid-cols-3 lg:grid-cols-5">
            {performanceMetrics.map((metric, index) => (
              <div
                key={metric.label}
                className={`px-1 md:px-4 ${index > 0 ? 'lg:border-l lg:border-border/70' : ''}`}
              >
                <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
                {metric.value === null ? (
                  <Skeleton className="mt-2 h-8 w-20" />
                ) : (
                  <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{metric.value}</p>
                )}
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{metric.detail}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <CareerReadinessCard
        interview={latestCompletedInterview}
        report={latestReport}
        isLoading={interviewsLoading || (Boolean(latestCompletedInterview) && reportLoading)}
        error={reportError instanceof Error ? reportError : null}
        historyError={interviewsError}
        onRetry={() => void refetchLatestReport()}
        onRetryHistory={() => void refetchInterviews()}
      />

      {/* Collapsible Detailed Stats Section */}
      <Collapsible open={isStatsOpen} onOpenChange={setIsStatsOpen}>
        <CollapsibleHeader className="group cursor-pointer flex items-center justify-between p-4 rounded-lg hover:bg-muted/50 transition-colors">
          <span className="text-lg font-semibold">Detailed Statistics</span>
          <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${isStatsOpen ? 'rotate-180' : ''}`} />
        </CollapsibleHeader>
        <CollapsibleContent className="pt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {interviewsLoading ? (
                      <Skeleton className="h-8 w-20" />
                    ) : (
                      <>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {stat.description}
                        </p>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Card className="border-border/80 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg tracking-tight">Interview history</CardTitle>
            <CardDescription className="mt-1">Review recent rounds and open any session for detailed feedback.</CardDescription>
          </div>
          <Button variant="outline" size="sm" className="shrink-0" asChild>
            <Link href="/dashboard/interviews">View all <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </CardHeader>
        <CardContent>
          {interviewsLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((item) => <Skeleton key={item} className="h-[76px] w-full rounded-xl" />)}
            </div>
          ) : interviewsError ? (
            <Alert variant="destructive">
              <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                <span>Interview history is temporarily unavailable.</span>
                <Button size="sm" variant="outline" onClick={() => void refetchInterviews()}>Retry</Button>
              </AlertDescription>
            </Alert>
          ) : recentInterviews.length > 0 ? (
            <div className="divide-y divide-border/70">
              {recentInterviews.map((interview) => {
                const interviewDate = interview.completed_at || interview.created_at;
                const score = interview.feedback?.overall_score;
                const statusLabel = interview.status.replaceAll('_', ' ');
                const statusClass = interview.status === 'completed'
                  ? 'border-primary/20 bg-primary/10 text-primary'
                  : interview.status === 'in_progress'
                    ? 'border-amber-500/20 bg-amber-500/10 text-amber-700'
                    : 'border-border bg-muted/50 text-muted-foreground';

                return (
                  <Link
                    key={interview.id}
                    href={`/dashboard/interviews/${interview.id}`}
                    className="group grid gap-3 py-4 transition-colors first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold group-hover:text-primary">{interview.title}</p>
                      <p className="mt-1 text-xs capitalize text-muted-foreground">
                        {interview.question_style || 'mixed'} interview · {interview.turn_count} turns
                      </p>
                    </div>
                    <time dateTime={interviewDate} className="text-xs text-muted-foreground">
                      {format(new Date(interviewDate), 'MMM d, yyyy')}
                    </time>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="min-w-10 text-right text-sm font-medium tabular-nums">
                        {typeof score === 'number' && Number.isFinite(score) ? `${Math.round(score * 100)}%` : '—'}
                      </span>
                      <Badge variant="outline" className={`capitalize ${statusClass}`}>{statusLabel}</Badge>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-muted/25 px-5 py-8 text-center">
              <MessageSquare className="mx-auto h-7 w-7 text-muted-foreground/70" />
              <p className="mt-3 font-medium">No interviews yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Your completed practice sessions will appear here.</p>
              <Button className="mt-4" asChild>
                <Link href="/dashboard/interviews">Start your first interview</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skill Analytics Section - Charts */}
      <div className="space-y-6 mt-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Skill Analytics</h2>
          <p className="text-muted-foreground mt-1">
            Track your performance and skill progression
          </p>
        </div>
        
        {interviewsLoading ? (
          <Card>
            <CardContent className="space-y-3 p-6">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </CardContent>
          </Card>
        ) : interviewsError ? null : completedInterviews.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No completed interviews yet</h3>
              <p className="text-muted-foreground mb-4">
                Complete an interview to see your skill analytics and progression charts.
              </p>
              <Button asChild>
                <Link href="/dashboard/interviews">
                  Start an Interview
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
        <div className="space-y-6">
          {(averagesError || progressionError) && (
            <Alert variant="destructive">
              <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                <span>Some skill analytics couldn’t be loaded.</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void refetchAverages();
                    void refetchProgression();
                  }}
                >
                  Retry analytics
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="progression">Progression</TabsTrigger>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
              <TabsTrigger value="interviews">Interviews</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Skill Averages */}
              {averagesLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <Skeleton className="h-64 w-full" />
                  </CardContent>
                </Card>
              ) : skillAverages ? (
                <SkillAveragesCard
                  averages={skillAverages}
                  title="Average Skill Scores"
                  description="Your average performance across all completed interviews"
                />
              ) : averagesError ? null : (
                <Card>
                  <CardContent className="p-6 text-center text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No skill data available yet. Complete an interview to see your skill scores.</p>
                  </CardContent>
                </Card>
              )}

              {/* Skill Progression Chart */}
              {progressionLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <Skeleton className="h-96 w-full" />
                  </CardContent>
                </Card>
              ) : skillProgression && (
                Object.values(skillProgression).some(skill => skill.length > 0) ? (
                  <SkillProgressionChart
                    data={skillProgression}
                    title="Skill Progression Over Time"
                    description="Track how your skills improve across interviews"
                  />
                ) : (
                  <Card>
                    <CardContent className="p-6 text-center text-muted-foreground">
                      <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Complete more interviews to see progression over time.</p>
                    </CardContent>
                  </Card>
                )
              )}
            </TabsContent>

            {/* Progression Tab */}
            <TabsContent value="progression" className="space-y-6">
              {progressionLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <Skeleton className="h-96 w-full" />
                  </CardContent>
                </Card>
              ) : skillProgression && (
                Object.values(skillProgression).some(skill => skill.length > 0) ? (
                  <SkillProgressionChart
                    data={skillProgression}
                    title="Skill Progression Over Time"
                    description="Track how your skills improve across interviews"
                  />
                ) : (
                  <Card>
                    <CardContent className="p-6 text-center text-muted-foreground">
                      <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Complete more interviews to see progression over time.</p>
                    </CardContent>
                  </Card>
                )
              )}
            </TabsContent>

            {/* Comparison Tab */}
            <TabsContent value="comparison" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Compare Interviews</CardTitle>
                  <CardDescription>
                    Select 2-3 completed interviews to compare skill scores
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {completedInterviews.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No completed interviews to compare.
                    </p>
                  ) : (
                    <>
                      <div className="max-h-64 overflow-y-auto space-y-2 border rounded-lg p-4">
                        {completedInterviews.map((interview) => (
                          <div key={interview.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`interview-${interview.id}`}
                              checked={selectedInterviewIds.includes(interview.id)}
                              onCheckedChange={() => toggleInterviewSelection(interview.id)}
                              disabled={!selectedInterviewIds.includes(interview.id) && selectedInterviewIds.length >= 3}
                            />
                            <Label
                              htmlFor={`interview-${interview.id}`}
                              className="flex-1 cursor-pointer flex items-center justify-between"
                            >
                              <span className="font-medium">{interview.title}</span>
                              <span className="text-sm text-muted-foreground">
                                {interview.completed_at 
                                  ? format(new Date(interview.completed_at), 'MMM d, yyyy')
                                  : format(new Date(interview.created_at), 'MMM d, yyyy')}
                              </span>
                            </Label>
                          </div>
                        ))}
                      </div>
                      
                      {selectedInterviewIds.length > 0 && (
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted-foreground">
                            {selectedInterviewIds.length} interview(s) selected
                          </p>
                          <Button variant="outline" size="sm" onClick={clearSelection}>
                            Clear Selection
                          </Button>
                        </div>
                      )}

                      {selectedInterviewIds.length < 2 && (
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg dark:bg-yellow-950 dark:border-yellow-900">
                          <p className="text-sm text-yellow-800 dark:text-yellow-200">
                            Select at least 2 interviews to compare.
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>

              {comparisonLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <Skeleton className="h-96 w-full" />
                  </CardContent>
                </Card>
              ) : skillComparison && selectedInterviewIds.length >= 2 ? (
                <SkillComparison
                  comparison={skillComparison}
                  title="Interview Skill Comparison"
                  description="Compare your performance across selected interviews"
                />
              ) : selectedInterviewIds.length >= 2 ? (
                <Card>
                  <CardContent className="p-6 text-center text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Loading comparison data...</p>
                  </CardContent>
                </Card>
              ) : null}
            </TabsContent>

            {/* Individual Interviews Tab */}
            <TabsContent value="interviews" className="space-y-6">
              {completedInterviews.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-semibold mb-2">No completed interviews</h3>
                    <p className="text-muted-foreground">
                      Complete an interview to see detailed skill breakdowns
                    </p>
                  </CardContent>
                </Card>
              ) : (
                completedInterviews.map((interview) => (
                  <InterviewSkillBreakdown key={interview.id} interviewId={interview.id} />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
        )}
      </div>
    </div>
  );
}

// Component to fetch and display individual interview skill breakdown
function InterviewSkillBreakdown({ interviewId }: { interviewId: number }) {
  const { data: skillBreakdown, isLoading } = useQuery({
    queryKey: ['interview-skills', interviewId],
    queryFn: () => interviewsApi.getInterviewSkills(interviewId),
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!skillBreakdown) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Skill breakdown not available for this interview.</p>
        </CardContent>
      </Card>
    );
  }

  return <InterviewSkillCard breakdown={skillBreakdown} />;
}
