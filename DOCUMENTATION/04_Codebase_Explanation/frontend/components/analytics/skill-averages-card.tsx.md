# File: `frontend/components/analytics/skill-averages-card.tsx`

## 1. File Path

- Repository path: `frontend/components/analytics/skill-averages-card.tsx`
- Source file line count: 120

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 2 | `import { TrendingUp, TrendingDown, Minus } from 'lucide-react';` |
| 3 | `import { Badge } from '@/components/ui/badge';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 24 | Function/export | `SkillAveragesCard` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 4 | `import { TrendingUp, TrendingDown, Minus } from 'lucide-react';` |
| 5 | `import { Badge } from '@/components/ui/badge';` |
| 6 | `` |
| 7 | `interface SkillAveragesCardProps {` |
| 8 | `  averages: {` |
| 9 | `    communication: number;` |
| 10 | `    technical: number;` |
| 11 | `    problem_solving: number;` |
| 12 | `    code_quality: number;` |
| 13 | `  };` |
| 14 | `  previousAverages?: {` |
| 15 | `    communication: number;` |
| 16 | `    technical: number;` |
| 17 | `    problem_solving: number;` |
| 18 | `    code_quality: number;` |
| 19 | `  };` |
| 20 | `  title?: string;` |
| 21 | `  description?: string;` |
| 22 | `}` |
| 23 | `` |
| 24 | `export function SkillAveragesCard({ ` |
| 25 | `  averages, ` |
| 26 | `  previousAverages,` |
| 27 | `  title = 'Average Skill Scores',` |
| 28 | `  description ` |
| 29 | `}: SkillAveragesCardProps) {` |
| 30 | `  const skills = [` |
| 31 | `    { key: 'communication' as const, label: 'Communication', color: 'bg-blue-500' },` |
| 32 | `    { key: 'technical' as const, label: 'Technical', color: 'bg-green-500' },` |
| 33 | `    { key: 'problem_solving' as const, label: 'Problem Solving', color: 'bg-yellow-500' },` |
| 34 | `    { key: 'code_quality' as const, label: 'Code Quality', color: 'bg-red-500' },` |
| 35 | `  ];` |
| 36 | `` |
| 37 | `  const getTrend = (current: number, previous?: number) =&gt; {` |
| 38 | `    if (!previous) return null;` |
| 39 | `    const diff = current - previous;` |
| 40 | `    if (Math.abs(diff) &lt; 0.01) return 'stable';` |
| 41 | `    return diff &gt; 0 ? 'up' : 'down';` |
| 42 | `  };` |
| 43 | `` |
| 44 | `  const getTrendIcon = (trend: 'up' \| 'down' \| 'stable' \| null) =&gt; {` |
| 45 | `    if (trend === 'up') return &lt;TrendingUp className="h-4 w-4 text-green-500" /&gt;;` |
| 46 | `    if (trend === 'down') return &lt;TrendingDown className="h-4 w-4 text-red-500" /&gt;;` |
| 47 | `    if (trend === 'stable') return &lt;Minus className="h-4 w-4 text-gray-500" /&gt;;` |
| 48 | `    return null;` |
| 49 | `  };` |
| 50 | `` |
| 51 | `  const getScoreColor = (score: number) =&gt; {` |
| 52 | `    if (score &gt;= 0.8) return 'text-green-600';` |
| 53 | `    if (score &gt;= 0.6) return 'text-yellow-600';` |
| 54 | `    return 'text-red-600';` |
| 55 | `  };` |
| 56 | `` |
| 57 | `  return (` |
| 58 | `    &lt;Card&gt;` |
| 59 | `      &lt;CardHeader&gt;` |
| 60 | `        &lt;CardTitle&gt;{title}&lt;/CardTitle&gt;` |
| 61 | `        {description && &lt;CardDescription&gt;{description}&lt;/CardDescription&gt;}` |
| 62 | `      &lt;/CardHeader&gt;` |
| 63 | `      &lt;CardContent&gt;` |
| 64 | `        &lt;div className="grid grid-cols-1 md:grid-cols-2 gap-4"&gt;` |
| 65 | `          {skills.map((skill) =&gt; {` |
| 66 | `            const score = averages[skill.key];` |
| 67 | `            const percentage = Math.round(score * 100);` |
| 68 | `            const previousScore = previousAverages?.[skill.key];` |
| 69 | `            const trend = getTrend(score, previousScore);` |
| 70 | `            const trendDiff = previousScore ? Math.round((score - previousScore) * 100) : null;` |
| 71 | `` |
| 72 | `            return (` |
| 73 | `              &lt;div` |
| 74 | `                key={skill.key}` |
| 75 | `                className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"` |
| 76 | `              &gt;` |
| 77 | `                &lt;div className="flex items-center justify-between mb-2"&gt;` |
| 78 | `                  &lt;div className="flex items-center space-x-2"&gt;` |
| 79 | `                    &lt;div className={`w-3 h-3 rounded-full ${skill.color}`} /&gt;` |
| 80 | `                    &lt;span className="font-medium"&gt;{skill.label}&lt;/span&gt;` |
| 81 | `                  &lt;/div&gt;` |
| 82 | `                  {trend && trendDiff !== null && (` |
| 83 | `                    &lt;div className="flex items-center space-x-1"&gt;` |
| 84 | `                      {getTrendIcon(trend)}` |
| 85 | `                      &lt;span className={`text-sm ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}&gt;` |
| 86 | `                        {Math.abs(trendDiff)}%` |
| 87 | `                      &lt;/span&gt;` |
| 88 | `                    &lt;/div&gt;` |
| 89 | `                  )}` |
| 90 | `                &lt;/div&gt;` |
| 91 | `                &lt;div className="flex items-baseline space-x-2"&gt;` |
| 92 | `                  &lt;span className={`text-3xl font-bold ${getScoreColor(score)}`}&gt;` |
| 93 | `                    {percentage}%` |
| 94 | `                  &lt;/span&gt;` |
| 95 | `                  {previousScore && (` |
| 96 | `                    &lt;span className="text-sm text-muted-foreground"&gt;` |
| 97 | `                      (was {Math.round(previousScore * 100)}%)` |
| 98 | `                    &lt;/span&gt;` |
| 99 | `                  )}` |
| 100 | `                &lt;/div&gt;` |
| 101 | `                {/* Progress bar */}` |
| 102 | `                &lt;div className="mt-2 w-full bg-gray-200 rounded-full h-2"&gt;` |
| 103 | `                  &lt;div` |
| 104 | `                    className={`${skill.color} h-2 rounded-full transition-all duration-300`}` |
| 105 | `                    style={{ width: `${percentage}%` }}` |
| 106 | `                  /&gt;` |
| 107 | `                &lt;/div&gt;` |
| 108 | `              &lt;/div&gt;` |
| 109 | `            );` |
| 110 | `          })}` |
| 111 | `        &lt;/div&gt;` |
| 112 | `      &lt;/CardContent&gt;` |
| 113 | `    &lt;/Card&gt;` |
| 114 | `  );` |
| 115 | `}` |
| 116 | `` |
| 117 | `` |
| 118 | `` |
| 119 | `` |
| 120 | `` |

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
