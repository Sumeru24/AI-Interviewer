# File: `frontend/components/analytics/interview-skill-card.tsx`

## 1. File Path

- Repository path: `frontend/components/analytics/interview-skill-card.tsx`
- Source file line count: 206

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 2 | `import { Badge } from '@/components/ui/badge';` |
| 3 | `import { SkillRadarChart } from './skill-radar-chart';` |
| 4 | `import { InterviewSkillBreakdown } from '@/lib/api/interviews';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 22 | Function/export | `InterviewSkillCard` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 4 | `import { Badge } from '@/components/ui/badge';` |
| 5 | `import {` |
| 6 | `  CheckCircle2,` |
| 7 | `  XCircle,` |
| 8 | `  Lightbulb,` |
| 9 | `  MessageSquare,` |
| 10 | `  Code2,` |
| 11 | `  Puzzle,` |
| 12 | `  FileCode2,` |
| 13 | `} from 'lucide-react';` |
| 14 | `import { SkillRadarChart } from './skill-radar-chart';` |
| 15 | `import { InterviewSkillBreakdown } from '@/lib/api/interviews';` |
| 16 | `` |
| 17 | `interface InterviewSkillCardProps {` |
| 18 | `  breakdown: InterviewSkillBreakdown;` |
| 19 | `  showRadar?: boolean;` |
| 20 | `}` |
| 21 | `` |
| 22 | `export function InterviewSkillCard({ breakdown, showRadar = true }: InterviewSkillCardProps) {` |
| 23 | `  const { skill_breakdown, interview_title, completed_at } = breakdown;` |
| 24 | `` |
| 25 | `  // Build radar chart data only from evaluated skills. Missing scores must not` |
| 26 | `  // be plotted as zero.` |
| 27 | `  const radarData = [` |
| 28 | `    { skill: 'Communication', score: skill_breakdown.communication.score },` |
| 29 | `    { skill: 'Technical', score: skill_breakdown.technical.score },` |
| 30 | `    { skill: 'Problem Solving', score: skill_breakdown.problem_solving.score },` |
| 31 | `    { skill: 'Code Quality', score: skill_breakdown.code_quality.score },` |
| 32 | `  ]` |
| 33 | `    .filter((entry): entry is { skill: string; score: number } =&gt; entry.score !== null)` |
| 34 | `    .map((entry) =&gt; ({ ...entry, score: Math.round(entry.score * 100) }));` |
| 35 | `` |
| 36 | `  const skills = [` |
| 37 | `    {` |
| 38 | `      key: 'communication' as const,` |
| 39 | `      label: 'Communication',` |
| 40 | `      Icon: MessageSquare,` |
| 41 | `    },` |
| 42 | `    { key: 'technical' as const, label: 'Technical', Icon: Code2 },` |
| 43 | `    {` |
| 44 | `      key: 'problem_solving' as const,` |
| 45 | `      label: 'Problem Solving',` |
| 46 | `      Icon: Puzzle,` |
| 47 | `    },` |
| 48 | `    { key: 'code_quality' as const, label: 'Code Quality', Icon: FileCode2 },` |
| 49 | `  ];` |
| 50 | `` |
| 51 | `  const getScoreColor = (score: number \| null) =&gt; {` |
| 52 | `    if (score === null) return 'bg-gray-300';` |
| 53 | `    if (score &gt;= 0.8) return 'bg-green-500';` |
| 54 | `    if (score &gt;= 0.6) return 'bg-yellow-500';` |
| 55 | `    return 'bg-red-500';` |
| 56 | `  };` |
| 57 | `` |
| 58 | `  const getScoreLabel = (score: number \| null) =&gt; {` |
| 59 | `    if (score === null) return 'Not evaluated';` |
| 60 | `    if (score &gt;= 0.8) return 'Excellent';` |
| 61 | `    if (score &gt;= 0.6) return 'Good';` |
| 62 | `    return 'Needs Improvement';` |
| 63 | `  };` |
| 64 | `` |
| 65 | `  return (` |
| 66 | `    &lt;div className="space-y-6"&gt;` |
| 67 | `      {/* Header */}` |
| 68 | `      &lt;Card&gt;` |
| 69 | `        &lt;CardHeader&gt;` |
| 70 | `          &lt;CardTitle&gt;{interview_title}&lt;/CardTitle&gt;` |
| 71 | `          {completed_at && (` |
| 72 | `            &lt;CardDescription&gt;` |
| 73 | `              Completed on {new Date(completed_at).toLocaleDateString('en-US', {` |
| 74 | `                year: 'numeric',` |
| 75 | `                month: 'long',` |
| 76 | `                day: 'numeric',` |
| 77 | `              })}` |
| 78 | `            &lt;/CardDescription&gt;` |
| 79 | `          )}` |
| 80 | `        &lt;/CardHeader&gt;` |
| 81 | `      &lt;/Card&gt;` |
| 82 | `` |
| 83 | `      {/* Radar Chart */}` |
| 84 | `      {showRadar && radarData.length &gt;= 3 && (` |
| 85 | `        &lt;SkillRadarChart` |
| 86 | `          data={radarData}` |
| 87 | `          title="Skill Breakdown"` |
| 88 | `          description="Performance across evaluated skill areas"` |
| 89 | `        /&gt;` |
| 90 | `      )}` |
| 91 | `      {showRadar && radarData.length &gt; 0 && radarData.length &lt; 3 && (` |
| 92 | `        &lt;Card&gt;` |
| 93 | `          &lt;CardContent className="py-5 text-sm text-muted-foreground"&gt;` |
| 94 | `            A radar chart needs at least three evaluated skills. Missing skills` |
| 95 | `            are shown as not evaluated below rather than plotted as zero.` |
| 96 | `          &lt;/CardContent&gt;` |
| 97 | `        &lt;/Card&gt;` |
| 98 | `      )}` |
| 99 | `` |
| 100 | `      {/* Detailed Breakdown per Skill */}` |
| 101 | `      &lt;div className="grid grid-cols-1 md:grid-cols-2 gap-4"&gt;` |
| 102 | `        {skills.map((skill) =&gt; {` |
| 103 | `          const skillData = skill_breakdown[skill.key];` |
| 104 | `          const score = skillData.score;` |
| 105 | `          const percentage = score === null ? null : Math.round(score * 100);` |
| 106 | `          const Icon = skill.Icon;` |
| 107 | `` |
| 108 | `          return (` |
| 109 | `            &lt;Card key={skill.key}&gt;` |
| 110 | `              &lt;CardHeader&gt;` |
| 111 | `                &lt;div className="flex items-center justify-between"&gt;` |
| 112 | `                  &lt;CardTitle className="text-lg flex items-center space-x-2"&gt;` |
| 113 | `                    &lt;Icon className="h-4 w-4 text-muted-foreground" /&gt;` |
| 114 | `                    &lt;span&gt;{skill.label}&lt;/span&gt;` |
| 115 | `                  &lt;/CardTitle&gt;` |
| 116 | `                  &lt;Badge` |
| 117 | `                    className={` |
| 118 | `                      score === null` |
| 119 | `                        ? 'bg-muted text-muted-foreground'` |
| 120 | `                        : getScoreColor(score)` |
| 121 | `                    }` |
| 122 | `                  &gt;` |
| 123 | `                    {percentage === null` |
| 124 | `                      ? 'Not evaluated'` |
| 125 | `                      : `${percentage}% - ${getScoreLabel(score)}`}` |
| 126 | `                  &lt;/Badge&gt;` |
| 127 | `                &lt;/div&gt;` |
| 128 | `              &lt;/CardHeader&gt;` |
| 129 | `              &lt;CardContent className="space-y-4"&gt;` |
| 130 | `                {/* Score Bar */}` |
| 131 | `                &lt;div&gt;` |
| 132 | `                  &lt;div className="flex justify-between text-sm text-muted-foreground mb-1"&gt;` |
| 133 | `                    &lt;span&gt;Score&lt;/span&gt;` |
| 134 | `                    &lt;span&gt;{percentage === null ? 'Not evaluated' : `${percentage}%`}&lt;/span&gt;` |
| 135 | `                  &lt;/div&gt;` |
| 136 | `                  &lt;div className="w-full bg-gray-200 rounded-full h-2"&gt;` |
| 137 | `                    &lt;div` |
| 138 | `                      className={`${getScoreColor(score)} h-2 rounded-full transition-all`}` |
| 139 | `                      style={{ width: `${percentage ?? 0}%` }}` |
| 140 | `                    /&gt;` |
| 141 | `                  &lt;/div&gt;` |
| 142 | `                &lt;/div&gt;` |
| 143 | `` |
| 144 | `                {/* Strengths */}` |
| 145 | `                {skillData.strengths && skillData.strengths.length &gt; 0 && (` |
| 146 | `                  &lt;div&gt;` |
| 147 | `                    &lt;div className="flex items-center space-x-2 mb-2"&gt;` |
| 148 | `                      &lt;CheckCircle2 className="h-4 w-4 text-green-500" /&gt;` |
| 149 | `                      &lt;span className="font-semibold text-sm"&gt;Strengths&lt;/span&gt;` |
| 150 | `                    &lt;/div&gt;` |
| 151 | `                    &lt;ul className="space-y-1 ml-6"&gt;` |
| 152 | `                      {skillData.strengths.map((strength, idx) =&gt; (` |
| 153 | `                        &lt;li key={idx} className="text-sm text-muted-foreground list-disc"&gt;` |
| 154 | `                          {strength}` |
| 155 | `                        &lt;/li&gt;` |
| 156 | `                      ))}` |
| 157 | `                    &lt;/ul&gt;` |
| 158 | `                  &lt;/div&gt;` |
| 159 | `                )}` |
| 160 | `` |
| 161 | `                {/* Weaknesses */}` |
| 162 | `                {skillData.weaknesses && skillData.weaknesses.length &gt; 0 && (` |
| 163 | `                  &lt;div&gt;` |
| 164 | `                    &lt;div className="flex items-center space-x-2 mb-2"&gt;` |
| 165 | `                      &lt;XCircle className="h-4 w-4 text-red-500" /&gt;` |
| 166 | `                      &lt;span className="font-semibold text-sm"&gt;Areas for Improvement&lt;/span&gt;` |
| 167 | `                    &lt;/div&gt;` |
| 168 | `                    &lt;ul className="space-y-1 ml-6"&gt;` |
| 169 | `                      {skillData.weaknesses.map((weakness, idx) =&gt; (` |
| 170 | `                        &lt;li key={idx} className="text-sm text-muted-foreground list-disc"&gt;` |
| 171 | `                          {weakness}` |
| 172 | `                        &lt;/li&gt;` |
| 173 | `                      ))}` |
| 174 | `                    &lt;/ul&gt;` |
| 175 | `                  &lt;/div&gt;` |
| 176 | `                )}` |
| 177 | `` |
| 178 | `                {/* Recommendations */}` |
| 179 | `                {skillData.recommendations && skillData.recommendations.length &gt; 0 && (` |
| 180 | `                  &lt;div&gt;` |
| 181 | `                    &lt;div className="flex items-center space-x-2 mb-2"&gt;` |
| 182 | `                      &lt;Lightbulb className="h-4 w-4 text-yellow-500" /&gt;` |
| 183 | `                      &lt;span className="font-semibold text-sm"&gt;Recommendations&lt;/span&gt;` |
| 184 | `                    &lt;/div&gt;` |
| 185 | `                    &lt;ul className="space-y-1 ml-6"&gt;` |
| 186 | `                      {skillData.recommendations.map((rec, idx) =&gt; (` |
| 187 | `                        &lt;li key={idx} className="text-sm text-muted-foreground list-disc"&gt;` |
| 188 | `                          {rec}` |
| 189 | `                        &lt;/li&gt;` |
| 190 | `                      ))}` |
| 191 | `                    &lt;/ul&gt;` |
| 192 | `                  &lt;/div&gt;` |
| 193 | `                )}` |
| 194 | `              &lt;/CardContent&gt;` |
| 195 | `            &lt;/Card&gt;` |
| 196 | `          );` |
| 197 | `        })}` |
| 198 | `      &lt;/div&gt;` |
| 199 | `    &lt;/div&gt;` |
| 200 | `  );` |
| 201 | `}` |
| 202 | `` |
| 203 | `` |
| 204 | `` |
| 205 | `` |
| 206 | `` |

## 7. Variables and Data Structures

Variables, parameters, typed state, JSX props, Pydantic fields, or SQLAlchemy fields appear in the numbered source map. Read the declaration and the surrounding control flow together.

## 8. Input and Output

- Inputs may include HTTP data, user actions, state dictionaries, database entities, provider responses, or code strings.
- Outputs may include rendered UI, Pydantic/JSON responses, database mutations, graph state, Docker results, or logs.
- Exact input/output names are identified in the source map and symbol table.

## 9. Logic and Algorithms

Follow the source top-down:

1. declarations/imports establish dependencies;
2. functions/classes define behavior;
3. conditionals and loops implement decisions;
4. calls update database/AI/voice/UI state;
5. returned values become route responses or component output.

## 10. Execution Flow

Trace calls into this file from a route, page, graph, LiveKit session, or test. In frontend files, export a component/function and use it from an importing module. In backend files, FastAPI, LangGraph, or SQLAlchemy calls may invoke it.

## 11. Dependencies on Other Files

The import/dependency table is the direct evidence. Remove or change a dependency only after checking callers and circular imports.

## 12. Contribution to the Complete Project

This source unit supplies a verified implementation responsibility. It is not a standalone feature by itself; it participates in the higher-level flow described in sections 5, 7, 8, 11, and 12.

## 13. Practical Example

Use the source in context: start the relevant route/page/graph step, provide valid input, and observe the output or persisted state named in this file.

Example debugging procedure:

1. set breakpoints at its first and last meaningful lines;
2. inspect actual input;
3. step through branch decisions;
4. inspect state after the call;
5. confirm the resulting response or UI.

## 14. Possible Viva Questions

- What is the purpose of this file?
- Which system component owns this responsibility?
- Which symbols in this file are most important?
- What input does it receive?
- What output or side effect does it produce?
- Which other files does it depend on?
- What would break if this file were removed?
- What would happen if one of its external dependencies failed?
- How would you test this file?

## 15. Modification Impact

- **Remove the file:** imports or route/component registration can fail immediately.
- **Change function behavior:** callers may receive wrong state, UI, or API output.
- **Change types/schema:** Pydantic or TypeScript consumers may validate differently.
- **Change external calls:** latency, fallback, credentials, and error handling change.
- **Change persistence:** database and state conversion may become inconsistent.
