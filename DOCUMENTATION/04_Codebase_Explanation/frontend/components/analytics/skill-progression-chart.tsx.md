# File: `frontend/components/analytics/skill-progression-chart.tsx`

## 1. File Path

- Repository path: `frontend/components/analytics/skill-progression-chart.tsx`
- Source file line count: 123

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';` |
| 2 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 3 | `import { format } from 'date-fns';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 18 | Function/export | `SkillProgressionChart` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';` |
| 4 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 5 | `import { format } from 'date-fns';` |
| 6 | `` |
| 7 | `interface SkillProgressionChartProps {` |
| 8 | `  data: {` |
| 9 | `    communication: Array&lt;{ interview_id: number; interview_title: string; date: string; score: number }&gt;;` |
| 10 | `    technical: Array&lt;{ interview_id: number; interview_title: string; date: string; score: number }&gt;;` |
| 11 | `    problem_solving: Array&lt;{ interview_id: number; interview_title: string; date: string; score: number }&gt;;` |
| 12 | `    code_quality: Array&lt;{ interview_id: number; interview_title: string; date: string; score: number }&gt;;` |
| 13 | `  };` |
| 14 | `  title?: string;` |
| 15 | `  description?: string;` |
| 16 | `}` |
| 17 | `` |
| 18 | `export function SkillProgressionChart({ data, title = 'Skill Progression Over Time', description }: SkillProgressionChartProps) {` |
| 19 | `  // Combine all skills into single timeline` |
| 20 | `  const allDates = new Set&lt;string&gt;();` |
| 21 | `  ` |
| 22 | `  Object.values(data).forEach(skillData =&gt; {` |
| 23 | `    skillData.forEach(point =&gt; allDates.add(point.date));` |
| 24 | `  });` |
| 25 | `` |
| 26 | `  const sortedDates = Array.from(allDates).sort();` |
| 27 | `` |
| 28 | `  // Build combined data points` |
| 29 | `  const chartData = sortedDates.map(date =&gt; {` |
| 30 | `    const point: any = { date, formattedDate: format(new Date(date), 'MMM d, yyyy') };` |
| 31 | `` |
| 32 | `    // Find scores for each skill at this date` |
| 33 | `    const commPoint = data.communication.find(p =&gt; p.date === date);` |
| 34 | `    const techPoint = data.technical.find(p =&gt; p.date === date);` |
| 35 | `    const probPoint = data.problem_solving.find(p =&gt; p.date === date);` |
| 36 | `    const codePoint = data.code_quality.find(p =&gt; p.date === date);` |
| 37 | `` |
| 38 | `    point['Communication'] = commPoint ? Math.round(commPoint.score * 100) : null;` |
| 39 | `    point['Technical'] = techPoint ? Math.round(techPoint.score * 100) : null;` |
| 40 | `    point['Problem Solving'] = probPoint ? Math.round(probPoint.score * 100) : null;` |
| 41 | `    point['Code Quality'] = codePoint ? Math.round(codePoint.score * 100) : null;` |
| 42 | `` |
| 43 | `    return point;` |
| 44 | `  });` |
| 45 | `` |
| 46 | `  const colors = {` |
| 47 | `    'Communication': '#3b82f6',` |
| 48 | `    'Technical': '#10b981',` |
| 49 | `    'Problem Solving': '#f59e0b',` |
| 50 | `    'Code Quality': '#ef4444',` |
| 51 | `  };` |
| 52 | `` |
| 53 | `  return (` |
| 54 | `    &lt;Card&gt;` |
| 55 | `      &lt;CardHeader&gt;` |
| 56 | `        &lt;CardTitle&gt;{title}&lt;/CardTitle&gt;` |
| 57 | `        {description && &lt;CardDescription&gt;{description}&lt;/CardDescription&gt;}` |
| 58 | `      &lt;/CardHeader&gt;` |
| 59 | `      &lt;CardContent&gt;` |
| 60 | `        &lt;ResponsiveContainer width="100%" height={400}&gt;` |
| 61 | `          &lt;LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}&gt;` |
| 62 | `            &lt;CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /&gt;` |
| 63 | `            &lt;XAxis ` |
| 64 | `              dataKey="formattedDate" ` |
| 65 | `              tick={{ fontSize: 12, fill: '#6b7280' }}` |
| 66 | `              angle={-45}` |
| 67 | `              textAnchor="end"` |
| 68 | `              height={80}` |
| 69 | `            /&gt;` |
| 70 | `            &lt;YAxis ` |
| 71 | `              domain={[0, 100]}` |
| 72 | `              tick={{ fontSize: 12, fill: '#6b7280' }}` |
| 73 | `              label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', style: { fill: '#6b7280' } }}` |
| 74 | `            /&gt;` |
| 75 | `            &lt;Tooltip` |
| 76 | `              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}` |
| 77 | `              formatter={(value: number) =&gt; [`${value}%`, 'Score']}` |
| 78 | `              labelFormatter={(label) =&gt; `Date: ${label}`}` |
| 79 | `            /&gt;` |
| 80 | `            &lt;Legend /&gt;` |
| 81 | `            &lt;Line ` |
| 82 | `              type="monotone" ` |
| 83 | `              dataKey="Communication" ` |
| 84 | `              stroke={colors['Communication']} ` |
| 85 | `              strokeWidth={2}` |
| 86 | `              dot={{ r: 4 }}` |
| 87 | `              connectNulls` |
| 88 | `            /&gt;` |
| 89 | `            &lt;Line ` |
| 90 | `              type="monotone" ` |
| 91 | `              dataKey="Technical" ` |
| 92 | `              stroke={colors['Technical']} ` |
| 93 | `              strokeWidth={2}` |
| 94 | `              dot={{ r: 4 }}` |
| 95 | `              connectNulls` |
| 96 | `            /&gt;` |
| 97 | `            &lt;Line ` |
| 98 | `              type="monotone" ` |
| 99 | `              dataKey="Problem Solving" ` |
| 100 | `              stroke={colors['Problem Solving']} ` |
| 101 | `              strokeWidth={2}` |
| 102 | `              dot={{ r: 4 }}` |
| 103 | `              connectNulls` |
| 104 | `            /&gt;` |
| 105 | `            &lt;Line ` |
| 106 | `              type="monotone" ` |
| 107 | `              dataKey="Code Quality" ` |
| 108 | `              stroke={colors['Code Quality']} ` |
| 109 | `              strokeWidth={2}` |
| 110 | `              dot={{ r: 4 }}` |
| 111 | `              connectNulls` |
| 112 | `            /&gt;` |
| 113 | `          &lt;/LineChart&gt;` |
| 114 | `        &lt;/ResponsiveContainer&gt;` |
| 115 | `      &lt;/CardContent&gt;` |
| 116 | `    &lt;/Card&gt;` |
| 117 | `  );` |
| 118 | `}` |
| 119 | `` |
| 120 | `` |
| 121 | `` |
| 122 | `` |
| 123 | `` |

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
