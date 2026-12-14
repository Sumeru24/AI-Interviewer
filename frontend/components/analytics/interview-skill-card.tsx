'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  MessageSquare,
  Code2,
  Puzzle,
  FileCode2,
} from 'lucide-react';
import { SkillRadarChart } from './skill-radar-chart';
import { InterviewSkillBreakdown } from '@/lib/api/interviews';

interface InterviewSkillCardProps {
  breakdown: InterviewSkillBreakdown;
  showRadar?: boolean;
}

export function InterviewSkillCard({ breakdown, showRadar = true }: InterviewSkillCardProps) {
  const { skill_breakdown, interview_title, completed_at } = breakdown;

  // Build radar chart data only from evaluated skills. Missing scores must not
  // be plotted as zero.
  const radarData = [
    { skill: 'Communication', score: skill_breakdown.communication.score },
    { skill: 'Technical', score: skill_breakdown.technical.score },
    { skill: 'Problem Solving', score: skill_breakdown.problem_solving.score },
    { skill: 'Code Quality', score: skill_breakdown.code_quality.score },
  ]
    .filter((entry): entry is { skill: string; score: number } => entry.score !== null)
    .map((entry) => ({ ...entry, score: Math.round(entry.score * 100) }));

  const skills = [
    {
      key: 'communication' as const,
      label: 'Communication',
      Icon: MessageSquare,
    },
    { key: 'technical' as const, label: 'Technical', Icon: Code2 },
    {
      key: 'problem_solving' as const,
      label: 'Problem Solving',
      Icon: Puzzle,
    },
    { key: 'code_quality' as const, label: 'Code Quality', Icon: FileCode2 },
  ];

  const getScoreColor = (score: number | null) => {
    if (score === null) return 'bg-gray-300';
    if (score >= 0.8) return 'bg-green-500';
    if (score >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getScoreLabel = (score: number | null) => {
    if (score === null) return 'Not evaluated';
    if (score >= 0.8) return 'Excellent';
    if (score >= 0.6) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle>{interview_title}</CardTitle>
          {completed_at && (
            <CardDescription>
              Completed on {new Date(completed_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </CardDescription>
          )}
        </CardHeader>
      </Card>

      {/* Radar Chart */}
      {showRadar && radarData.length >= 3 && (
        <SkillRadarChart
          data={radarData}
          title="Skill Breakdown"
          description="Performance across evaluated skill areas"
        />
      )}
      {showRadar && radarData.length > 0 && radarData.length < 3 && (
        <Card>
          <CardContent className="py-5 text-sm text-muted-foreground">
            A radar chart needs at least three evaluated skills. Missing skills
            are shown as not evaluated below rather than plotted as zero.
          </CardContent>
        </Card>
      )}

      {/* Detailed Breakdown per Skill */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map((skill) => {
          const skillData = skill_breakdown[skill.key];
          const score = skillData.score;
          const percentage = score === null ? null : Math.round(score * 100);
          const Icon = skill.Icon;

          return (
            <Card key={skill.key}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span>{skill.label}</span>
                  </CardTitle>
                  <Badge
                    className={
                      score === null
                        ? 'bg-muted text-muted-foreground'
                        : getScoreColor(score)
                    }
                  >
                    {percentage === null
                      ? 'Not evaluated'
                      : `${percentage}% - ${getScoreLabel(score)}`}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Score Bar */}
                <div>
                  <div className="flex justify-between text-sm text-muted-foreground mb-1">
                    <span>Score</span>
                    <span>{percentage === null ? 'Not evaluated' : `${percentage}%`}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${getScoreColor(score)} h-2 rounded-full transition-all`}
                      style={{ width: `${percentage ?? 0}%` }}
                    />
                  </div>
                </div>

                {/* Strengths */}
                {skillData.strengths && skillData.strengths.length > 0 && (
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="font-semibold text-sm">Strengths</span>
                    </div>
                    <ul className="space-y-1 ml-6">
                      {skillData.strengths.map((strength, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground list-disc">
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Weaknesses */}
                {skillData.weaknesses && skillData.weaknesses.length > 0 && (
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <XCircle className="h-4 w-4 text-red-500" />
                      <span className="font-semibold text-sm">Areas for Improvement</span>
                    </div>
                    <ul className="space-y-1 ml-6">
                      {skillData.weaknesses.map((weakness, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground list-disc">
                          {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommendations */}
                {skillData.recommendations && skillData.recommendations.length > 0 && (
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <Lightbulb className="h-4 w-4 text-yellow-500" />
                      <span className="font-semibold text-sm">Recommendations</span>
                    </div>
                    <ul className="space-y-1 ml-6">
                      {skillData.recommendations.map((rec, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground list-disc">
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}





