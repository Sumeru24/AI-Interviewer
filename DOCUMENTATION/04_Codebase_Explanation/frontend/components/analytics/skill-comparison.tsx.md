# File: `frontend/components/analytics/skill-comparison.tsx`

## 1. File Path

- Repository path: `frontend/components/analytics/skill-comparison.tsx`
- Source file line count: 89

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 2 | `import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';` |
| 3 | `import { SkillComparisonResponse } from '@/lib/api/interviews';` |
| 4 | `import { format } from 'date-fns';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 14 | Function/export | `SkillComparison` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 4 | `import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';` |
| 5 | `import { SkillComparisonResponse } from '@/lib/api/interviews';` |
| 6 | `import { format } from 'date-fns';` |
| 7 | `` |
| 8 | `interface SkillComparisonProps {` |
| 9 | `  comparison: SkillComparisonResponse;` |
| 10 | `  title?: string;` |
| 11 | `  description?: string;` |
| 12 | `}` |
| 13 | `` |
| 14 | `export function SkillComparison({ comparison, title = 'Interview Comparison', description }: SkillComparisonProps) {` |
| 15 | `  // Build chart data` |
| 16 | `  const chartData = comparison.interviews.map(interview =&gt; {` |
| 17 | `    const interviewId = interview.id.toString();` |
| 18 | `    return {` |
| 19 | `      interview: interview.title.length &gt; 20 ` |
| 20 | `        ? `${interview.title.substring(0, 20)}...` ` |
| 21 | `        : interview.title,` |
| 22 | `      interviewId,` |
| 23 | `      date: interview.completed_at ` |
| 24 | `        ? format(new Date(interview.completed_at), 'MMM d')` |
| 25 | `        : 'N/A',` |
| 26 | `      'Communication': comparison.comparison.communication[interview.id] ` |
| 27 | `        ? Math.round(comparison.comparison.communication[interview.id] * 100)` |
| 28 | `        : 0,` |
| 29 | `      'Technical': comparison.comparison.technical[interview.id]` |
| 30 | `        ? Math.round(comparison.comparison.technical[interview.id] * 100)` |
| 31 | `        : 0,` |
| 32 | `      'Problem Solving': comparison.comparison.problem_solving[interview.id]` |
| 33 | `        ? Math.round(comparison.comparison.problem_solving[interview.id] * 100)` |
| 34 | `        : 0,` |
| 35 | `      'Code Quality': comparison.comparison.code_quality[interview.id]` |
| 36 | `        ? Math.round(comparison.comparison.code_quality[interview.id] * 100)` |
| 37 | `        : 0,` |
| 38 | `    };` |
| 39 | `  });` |
| 40 | `` |
| 41 | `  const colors = {` |
| 42 | `    'Communication': '#3b82f6',` |
| 43 | `    'Technical': '#10b981',` |
| 44 | `    'Problem Solving': '#f59e0b',` |
| 45 | `    'Code Quality': '#ef4444',` |
| 46 | `  };` |
| 47 | `` |
| 48 | `  return (` |
| 49 | `    &lt;Card&gt;` |
| 50 | `      &lt;CardHeader&gt;` |
| 51 | `        &lt;CardTitle&gt;{title}&lt;/CardTitle&gt;` |
| 52 | `        {description && &lt;CardDescription&gt;{description}&lt;/CardDescription&gt;}` |
| 53 | `      &lt;/CardHeader&gt;` |
| 54 | `      &lt;CardContent&gt;` |
| 55 | `        &lt;ResponsiveContainer width="100%" height={400}&gt;` |
| 56 | `          &lt;BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}&gt;` |
| 57 | `            &lt;CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /&gt;` |
| 58 | `            &lt;XAxis ` |
| 59 | `              dataKey="interview"` |
| 60 | `              angle={-45}` |
| 61 | `              textAnchor="end"` |
| 62 | `              height={100}` |
| 63 | `              tick={{ fontSize: 12, fill: '#6b7280' }}` |
| 64 | `            /&gt;` |
| 65 | `            &lt;YAxis ` |
| 66 | `              domain={[0, 100]}` |
| 67 | `              tick={{ fontSize: 12, fill: '#6b7280' }}` |
| 68 | `              label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', style: { fill: '#6b7280' } }}` |
| 69 | `            /&gt;` |
| 70 | `            &lt;Tooltip` |
| 71 | `              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}` |
| 72 | `              formatter={(value: number) =&gt; [`${value}%`, 'Score']}` |
| 73 | `            /&gt;` |
| 74 | `            &lt;Legend /&gt;` |
| 75 | `            &lt;Bar dataKey="Communication" fill={colors['Communication']} radius={[4, 4, 0, 0]} /&gt;` |
| 76 | `            &lt;Bar dataKey="Technical" fill={colors['Technical']} radius={[4, 4, 0, 0]} /&gt;` |
| 77 | `            &lt;Bar dataKey="Problem Solving" fill={colors['Problem Solving']} radius={[4, 4, 0, 0]} /&gt;` |
| 78 | `            &lt;Bar dataKey="Code Quality" fill={colors['Code Quality']} radius={[4, 4, 0, 0]} /&gt;` |
| 79 | `          &lt;/BarChart&gt;` |
| 80 | `        &lt;/ResponsiveContainer&gt;` |
| 81 | `      &lt;/CardContent&gt;` |
| 82 | `    &lt;/Card&gt;` |
| 83 | `  );` |
| 84 | `}` |
| 85 | `` |
| 86 | `` |
| 87 | `` |
| 88 | `` |
| 89 | `` |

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
