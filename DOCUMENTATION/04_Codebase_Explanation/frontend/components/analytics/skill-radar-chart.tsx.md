# File: `frontend/components/analytics/skill-radar-chart.tsx`

## 1. File Path

- Repository path: `frontend/components/analytics/skill-radar-chart.tsx`
- Source file line count: 60

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';` |
| 2 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 15 | Function/export | `SkillRadarChart` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';` |
| 4 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 5 | `` |
| 6 | `interface SkillRadarChartProps {` |
| 7 | `  data: {` |
| 8 | `    skill: string;` |
| 9 | `    score: number;` |
| 10 | `  }[];` |
| 11 | `  title?: string;` |
| 12 | `  description?: string;` |
| 13 | `}` |
| 14 | `` |
| 15 | `export function SkillRadarChart({ data, title = 'Skill Breakdown', description }: SkillRadarChartProps) {` |
| 16 | `  // Format data for Recharts (convert skill names to display format)` |
| 17 | `  const chartData = data.map(item =&gt; ({` |
| 18 | `    skill: item.skill.replace('_', ' ').replace(/\b\w/g, l =&gt; l.toUpperCase()),` |
| 19 | `    score: item.score,` |
| 20 | `    fullMark: 100,` |
| 21 | `  }));` |
| 22 | `` |
| 23 | `  return (` |
| 24 | `    &lt;Card&gt;` |
| 25 | `      &lt;CardHeader&gt;` |
| 26 | `        &lt;CardTitle&gt;{title}&lt;/CardTitle&gt;` |
| 27 | `        {description && &lt;CardDescription&gt;{description}&lt;/CardDescription&gt;}` |
| 28 | `      &lt;/CardHeader&gt;` |
| 29 | `      &lt;CardContent&gt;` |
| 30 | `        &lt;ResponsiveContainer width="100%" height={400}&gt;` |
| 31 | `          &lt;RadarChart data={chartData}&gt;` |
| 32 | `            &lt;PolarGrid stroke="#e5e7eb" /&gt;` |
| 33 | `            &lt;PolarAngleAxis ` |
| 34 | `              dataKey="skill" ` |
| 35 | `              tick={{ fontSize: 12, fill: '#6b7280' }}` |
| 36 | `            /&gt;` |
| 37 | `            &lt;PolarRadiusAxis ` |
| 38 | `              angle={90} ` |
| 39 | `              domain={[0, 100]} ` |
| 40 | `              tick={{ fontSize: 10, fill: '#9ca3af' }}` |
| 41 | `            /&gt;` |
| 42 | `            &lt;Radar` |
| 43 | `              name="Score"` |
| 44 | `              dataKey="score"` |
| 45 | `              stroke="#3b82f6"` |
| 46 | `              fill="#3b82f6"` |
| 47 | `              fillOpacity={0.6}` |
| 48 | `            /&gt;` |
| 49 | `            &lt;Legend /&gt;` |
| 50 | `          &lt;/RadarChart&gt;` |
| 51 | `        &lt;/ResponsiveContainer&gt;` |
| 52 | `      &lt;/CardContent&gt;` |
| 53 | `    &lt;/Card&gt;` |
| 54 | `  );` |
| 55 | `}` |
| 56 | `` |
| 57 | `` |
| 58 | `` |
| 59 | `` |
| 60 | `` |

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
