# File: `src/services/analysis/code_metrics.py`

## 1. File Path

- Repository path: `src/services/analysis/code_metrics.py`
- Source file line count: 155

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import List, Dict, Any` |
| 4 | `from datetime import datetime` |
| 5 | `from collections import defaultdict` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 8 | Class | `CodeMetrics` |
| 11 | Function | `__init__` |
| 14 | Function | `record_execution` |
| 53 | Function | `get_user_metrics` |
| 84 | Function | `get_interview_metrics` |
| 115 | Function | `get_global_stats` |
| 146 | Function | `get_code_metrics` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for tracking code execution metrics and analytics."""` |
| 2 | `` |
| 3 | `from typing import List, Dict, Any` |
| 4 | `from datetime import datetime` |
| 5 | `from collections import defaultdict` |
| 6 | `` |
| 7 | `` |
| 8 | `class CodeMetrics:` |
| 9 | `    """Service for tracking and analyzing code execution metrics."""` |
| 10 | `` |
| 11 | `    def __init__(self):` |
| 12 | `        self.metrics: Dict[str, Any] = defaultdict(list)` |
| 13 | `` |
| 14 | `    def record_execution(` |
| 15 | `        self,` |
| 16 | `        user_id: int,` |
| 17 | `        interview_id: int,` |
| 18 | `        code: str,` |
| 19 | `        language: str,` |
| 20 | `        execution_result: Dict[str, Any],` |
| 21 | `        code_quality: Dict[str, Any],` |
| 22 | `    ):` |
| 23 | `        """` |
| 24 | `        Record a code execution for analytics.` |
| 25 | `` |
| 26 | `        Args:` |
| 27 | `            user_id: User ID` |
| 28 | `            interview_id: Interview ID` |
| 29 | `            code: Code that was executed` |
| 30 | `            language: Programming language` |
| 31 | `            execution_result: Execution result from sandbox` |
| 32 | `            code_quality: Code quality analysis` |
| 33 | `        """` |
| 34 | `        metric = {` |
| 35 | `            "user_id": user_id,` |
| 36 | `            "interview_id": interview_id,` |
| 37 | `            "timestamp": datetime.utcnow().isoformat(),` |
| 38 | `            "language": language,` |
| 39 | `            "code_length": len(code),` |
| 40 | `            "execution_success": execution_result.get("success", False),` |
| 41 | `            "execution_time_ms": execution_result.get("execution_time_ms", 0),` |
| 42 | `            "exit_code": execution_result.get("exit_code", -1),` |
| 43 | `            "quality_score": code_quality.get("quality_score", 0.0),` |
| 44 | `            "correctness_score": code_quality.get("correctness_score", 0.0),` |
| 45 | `            "efficiency_score": code_quality.get("efficiency_score", 0.0),` |
| 46 | `            "readability_score": code_quality.get("readability_score", 0.0),` |
| 47 | `            "best_practices_score": code_quality.get("best_practices_score", 0.0),` |
| 48 | `        }` |
| 49 | `` |
| 50 | `        self.metrics[f"user_{user_id}"].append(metric)` |
| 51 | `        self.metrics[f"interview_{interview_id}"].append(metric)` |
| 52 | `` |
| 53 | `    def get_user_metrics(self, user_id: int) -&gt; Dict[str, Any]:` |
| 54 | `        """Get aggregated metrics for a user."""` |
| 55 | `        user_metrics = self.metrics.get(f"user_{user_id}", [])` |
| 56 | `` |
| 57 | `        if not user_metrics:` |
| 58 | `            return {` |
| 59 | `                "total_submissions": 0,` |
| 60 | `                "average_quality": 0.0,` |
| 61 | `                "success_rate": 0.0,` |
| 62 | `                "average_execution_time": 0.0,` |
| 63 | `            }` |
| 64 | `` |
| 65 | `        total = len(user_metrics)` |
| 66 | `        successful = sum(1 for m in user_metrics if m["execution_success"])` |
| 67 | `        avg_quality = sum(m["quality_score"] for m in user_metrics) / total` |
| 68 | `        avg_time = sum(m["execution_time_ms"] for m in user_metrics) / total` |
| 69 | `` |
| 70 | `        # Language breakdown` |
| 71 | `        languages = defaultdict(int)` |
| 72 | `        for m in user_metrics:` |
| 73 | `            languages[m["language"]] += 1` |
| 74 | `` |
| 75 | `        return {` |
| 76 | `            "total_submissions": total,` |
| 77 | `            "average_quality": avg_quality,` |
| 78 | `            "success_rate": successful / total if total &gt; 0 else 0.0,` |
| 79 | `            "average_execution_time_ms": avg_time,` |
| 80 | `            "language_breakdown": dict(languages),` |
| 81 | `            "quality_trend": [m["quality_score"] for m in user_metrics[-10:]],  # Last 10` |
| 82 | `        }` |
| 83 | `` |
| 84 | `    def get_interview_metrics(self, interview_id: int) -&gt; Dict[str, Any]:` |
| 85 | `        """Get aggregated metrics for an interview."""` |
| 86 | `        interview_metrics = self.metrics.get(f"interview_{interview_id}", [])` |
| 87 | `` |
| 88 | `        if not interview_metrics:` |
| 89 | `            return {` |
| 90 | `                "total_submissions": 0,` |
| 91 | `                "average_quality": 0.0,` |
| 92 | `                "success_rate": 0.0,` |
| 93 | `            }` |
| 94 | `` |
| 95 | `        total = len(interview_metrics)` |
| 96 | `        successful = sum(1 for m in interview_metrics if m["execution_success"])` |
| 97 | `        avg_quality = sum(m["quality_score"] for m in interview_metrics) / total` |
| 98 | `` |
| 99 | `        # Quality breakdown` |
| 100 | `        quality_ranges = {` |
| 101 | `            "excellent": sum(1 for m in interview_metrics if m["quality_score"] &gt;= 0.8),` |
| 102 | `            "good": sum(1 for m in interview_metrics if 0.6 &lt;= m["quality_score"] &lt; 0.8),` |
| 103 | `            "fair": sum(1 for m in interview_metrics if 0.4 &lt;= m["quality_score"] &lt; 0.6),` |
| 104 | `            "needs_improvement": sum(1 for m in interview_metrics if m["quality_score"] &lt; 0.4),` |
| 105 | `        }` |
| 106 | `` |
| 107 | `        return {` |
| 108 | `            "total_submissions": total,` |
| 109 | `            "average_quality": avg_quality,` |
| 110 | `            "success_rate": successful / total if total &gt; 0 else 0.0,` |
| 111 | `            "quality_breakdown": quality_ranges,` |
| 112 | `            "submissions": interview_metrics,` |
| 113 | `        }` |
| 114 | `` |
| 115 | `    def get_global_stats(self) -&gt; Dict[str, Any]:` |
| 116 | `        """Get global statistics across all users."""` |
| 117 | `        all_metrics = []` |
| 118 | `        for key, metrics in self.metrics.items():` |
| 119 | `            if key.startswith("user_"):` |
| 120 | `                all_metrics.extend(metrics)` |
| 121 | `` |
| 122 | `        if not all_metrics:` |
| 123 | `            return {` |
| 124 | `                "total_submissions": 0,` |
| 125 | `                "average_quality": 0.0,` |
| 126 | `                "success_rate": 0.0,` |
| 127 | `            }` |
| 128 | `` |
| 129 | `        total = len(all_metrics)` |
| 130 | `        successful = sum(1 for m in all_metrics if m["execution_success"])` |
| 131 | `        avg_quality = sum(m["quality_score"] for m in all_metrics) / total` |
| 132 | `` |
| 133 | `        return {` |
| 134 | `            "total_submissions": total,` |
| 135 | `            "average_quality": avg_quality,` |
| 136 | `            "success_rate": successful / total if total &gt; 0 else 0.0,` |
| 137 | `            "unique_users": len(set(m["user_id"] for m in all_metrics)),` |
| 138 | `            "unique_interviews": len(set(m["interview_id"] for m in all_metrics)),` |
| 139 | `        }` |
| 140 | `` |
| 141 | `` |
| 142 | `# Global metrics instance (in production, use Redis or database)` |
| 143 | `_global_metrics = CodeMetrics()` |
| 144 | `` |
| 145 | `` |
| 146 | `def get_code_metrics() -&gt; CodeMetrics:` |
| 147 | `    """Get global code metrics instance."""` |
| 148 | `    return _global_metrics` |
| 149 | `` |
| 150 | `` |
| 151 | `` |
| 152 | `` |
| 153 | `` |
| 154 | `` |
| 155 | `` |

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
