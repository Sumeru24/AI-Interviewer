# File: `src/services/analysis/code_analyzer.py`

## 1. File Path

- Repository path: `src/services/analysis/code_analyzer.py`
- Source file line count: 333

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Optional, List` |
| 4 | `import instructor` |
| 5 | `from pydantic import BaseModel, Field` |
| 7 | `from src.core.ai_client import create_ai_client` |
| 8 | `from src.core.config import settings` |
| 9 | `from src.services.execution.sandbox_service import SandboxService, Language as SandboxLanguage` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 12 | Class | `CodeQuality` |
| 44 | Class | `CodeAnalyzer` |
| 47 | Function | `__init__` |
| 51 | Function | `_get_openai_client` |
| 57 | Function | `_get_sandbox_service` |
| 62 | Async function | `analyze_code` |
| 171 | Async function | `generate_code_feedback_message` |
| 247 | Async function | `generate_adaptive_question` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for analyzing code quality and execution results."""` |
| 2 | `` |
| 3 | `from typing import Optional, List` |
| 4 | `import instructor` |
| 5 | `from pydantic import BaseModel, Field` |
| 6 | `` |
| 7 | `from src.core.ai_client import create_ai_client` |
| 8 | `from src.core.config import settings` |
| 9 | `from src.services.execution.sandbox_service import SandboxService, Language as SandboxLanguage` |
| 10 | `` |
| 11 | `` |
| 12 | `class CodeQuality(BaseModel):` |
| 13 | `    """Schema for code quality analysis."""` |
| 14 | `` |
| 15 | `    quality_score: float = Field(` |
| 16 | `        ..., ge=0.0, le=1.0, description="Overall code quality score (0-1)"` |
| 17 | `    )` |
| 18 | `    correctness_score: float = Field(` |
| 19 | `        ..., ge=0.0, le=1.0, description="Code correctness score (0-1)"` |
| 20 | `    )` |
| 21 | `    efficiency_score: float = Field(` |
| 22 | `        ..., ge=0.0, le=1.0, description="Code efficiency score (0-1)"` |
| 23 | `    )` |
| 24 | `    readability_score: float = Field(` |
| 25 | `        ..., ge=0.0, le=1.0, description="Code readability score (0-1)"` |
| 26 | `    )` |
| 27 | `    best_practices_score: float = Field(` |
| 28 | `        ..., ge=0.0, le=1.0, description="Best practices adherence score (0-1)"` |
| 29 | `    )` |
| 30 | `    strengths: list[str] = Field(` |
| 31 | `        default_factory=list, description="List of code strengths"` |
| 32 | `    )` |
| 33 | `    weaknesses: list[str] = Field(` |
| 34 | `        default_factory=list, description="List of code weaknesses or areas for improvement"` |
| 35 | `    )` |
| 36 | `    feedback: str = Field(` |
| 37 | `        ..., description="Detailed feedback on the code"` |
| 38 | `    )` |
| 39 | `    suggestions: list[str] = Field(` |
| 40 | `        default_factory=list, description="Specific suggestions for improvement"` |
| 41 | `    )` |
| 42 | `` |
| 43 | `` |
| 44 | `class CodeAnalyzer:` |
| 45 | `    """Service for analyzing code quality and execution results."""` |
| 46 | `` |
| 47 | `    def __init__(self):` |
| 48 | `        self._openai_client = None` |
| 49 | `        self._sandbox_service = None` |
| 50 | `` |
| 51 | `    def _get_openai_client(self):` |
| 52 | `        if self._openai_client is None:` |
| 53 | `            client = create_ai_client()` |
| 54 | `            self._openai_client = instructor.patch(client)` |
| 55 | `        return self._openai_client` |
| 56 | `` |
| 57 | `    def _get_sandbox_service(self):` |
| 58 | `        if self._sandbox_service is None:` |
| 59 | `            self._sandbox_service = SandboxService()` |
| 60 | `        return self._sandbox_service` |
| 61 | `` |
| 62 | `    async def analyze_code(` |
| 63 | `        self,` |
| 64 | `        code: str,` |
| 65 | `        language: str,` |
| 66 | `        execution_result: Optional[dict] = None,` |
| 67 | `        problem_statement: Optional[str] = None,` |
| 68 | `        context: Optional[dict] = None,` |
| 69 | `    ) -&gt; CodeQuality:` |
| 70 | `        """` |
| 71 | `        Analyze code quality and execution results.` |
| 72 | `` |
| 73 | `        Args:` |
| 74 | `            code: The code to analyze` |
| 75 | `            language: Programming language (python, javascript, etc.)` |
| 76 | `            execution_result: Optional execution result from sandbox (stdout, stderr, exit_code)` |
| 77 | `            problem_statement: Optional problem statement or requirements` |
| 78 | `            context: Optional context (interview question, conversation history)` |
| 79 | `` |
| 80 | `        Returns:` |
| 81 | `            CodeQuality object with scores and feedback` |
| 82 | `        """` |
| 83 | `        client = self._get_openai_client()` |
| 84 | `` |
| 85 | `        execution_context = ""` |
| 86 | `        if execution_result:` |
| 87 | `            stdout = execution_result.get("stdout", "")` |
| 88 | `            stderr = execution_result.get("stderr", "")` |
| 89 | `            exit_code = execution_result.get("exit_code", 0)` |
| 90 | `            success = execution_result.get("success", exit_code == 0)` |
| 91 | `` |
| 92 | `            execution_context = f"""` |
| 93 | `Execution Results:` |
| 94 | `- Success: {success}` |
| 95 | `- Exit Code: {exit_code}` |
| 96 | `- Stdout: {stdout[:500] if stdout else 'No output'}` |
| 97 | `- Stderr: {stderr[:500] if stderr else 'No errors'}` |
| 98 | `"""` |
| 99 | `` |
| 100 | `        problem_context = ""` |
| 101 | `        if problem_statement:` |
| 102 | `            problem_context = f"""` |
| 103 | `Problem Statement:` |
| 104 | `{problem_statement}` |
| 105 | `"""` |
| 106 | `` |
| 107 | `        interview_context = ""` |
| 108 | `        if context:` |
| 109 | `            interview_context = f"""` |
| 110 | `Interview Context:` |
| 111 | `- Question: {context.get('question', 'N/A')}` |
| 112 | `- Conversation: {context.get('conversation_summary', 'N/A')[:300]}` |
| 113 | `"""` |
| 114 | `` |
| 115 | `        prompt = f"""Analyze this code submission for quality, correctness, and best practices.` |
| 116 | `` |
| 117 | `Language: {language}` |
| 118 | `` |
| 119 | `Code:` |
| 120 | ````{language}` |
| 121 | `{code}` |
| 122 | ````` |
| 123 | `{execution_context}` |
| 124 | `{problem_context}` |
| 125 | `{interview_context}` |
| 126 | `` |
| 127 | `Evaluate on:` |
| 128 | `1. **Correctness** (0-1): Solves problem correctly, handles edge cases` |
| 129 | `2. **Efficiency** (0-1): Time/space complexity` |
| 130 | `3. **Readability** (0-1): Clean, well-structured, easy to understand` |
| 131 | `4. **Best Practices** (0-1): Follows language-specific best practices` |
| 132 | `` |
| 133 | `Calculate overall quality score (weighted: correctness 40%, efficiency 20%, readability 20%, best practices 20%).` |
| 134 | `` |
| 135 | `Identify:` |
| 136 | `- Strengths: What they did well` |
| 137 | `- Weaknesses: Areas for improvement` |
| 138 | `- Suggestions: Specific, actionable improvements` |
| 139 | `` |
| 140 | `Provide detailed, constructive feedback."""` |
| 141 | `` |
| 142 | `        try:` |
| 143 | `            result = await client.chat.completions.create(` |
| 144 | `                model=settings.GROQ_LLM_MODEL,` |
| 145 | `                response_model=CodeQuality,` |
| 146 | `                messages=[` |
| 147 | `                    {` |
| 148 | `                        "role": "system",` |
| 149 | `                        "content": "You are an expert code reviewer analyzing interview code submissions. Provide constructive, detailed feedback that helps candidates improve. Be specific and actionable.",` |
| 150 | `                    },` |
| 151 | `                    {"role": "user", "content": prompt},` |
| 152 | `                ],` |
| 153 | `                temperature=0.3,` |
| 154 | `            )` |
| 155 | `` |
| 156 | `            return result` |
| 157 | `` |
| 158 | `        except Exception:` |
| 159 | `            return CodeQuality(` |
| 160 | `                quality_score=0.5,` |
| 161 | `                correctness_score=0.5,` |
| 162 | `                efficiency_score=0.5,` |
| 163 | `                readability_score=0.5,` |
| 164 | `                best_practices_score=0.5,` |
| 165 | `                strengths=[],` |
| 166 | `                weaknesses=["Unable to analyze code quality."],` |
| 167 | `                feedback="Unable to analyze code quality due to an error.",` |
| 168 | `                suggestions=[],` |
| 169 | `            )` |
| 170 | `` |
| 171 | `    async def generate_code_feedback_message(` |
| 172 | `        self,` |
| 173 | `        code_quality: CodeQuality,` |
| 174 | `        execution_result: Optional[dict] = None,` |
| 175 | `    ) -&gt; str:` |
| 176 | `        """` |
| 177 | `        Generate a conversational feedback message for the interview.` |
| 178 | `` |
| 179 | `        Args:` |
| 180 | `            code_quality: Code quality analysis results` |
| 181 | `            execution_result: Optional execution result` |
| 182 | `` |
| 183 | `        Returns:` |
| 184 | `            Natural language feedback message` |
| 185 | `        """` |
| 186 | `        client = self._get_openai_client()` |
| 187 | `` |
| 188 | `        quality_summary = f"""` |
| 189 | `Code Quality Analysis:` |
| 190 | `- Overall Score: {code_quality.quality_score:.2f}/1.0` |
| 191 | `- Correctness: {code_quality.correctness_score:.2f}/1.0` |
| 192 | `- Efficiency: {code_quality.efficiency_score:.2f}/1.0` |
| 193 | `- Readability: {code_quality.readability_score:.2f}/1.0` |
| 194 | `- Best Practices: {code_quality.best_practices_score:.2f}/1.0` |
| 195 | `` |
| 196 | `Strengths: {', '.join(code_quality.strengths) if code_quality.strengths else 'None identified'}` |
| 197 | `Weaknesses: {', '.join(code_quality.weaknesses) if code_quality.weaknesses else 'None identified'}` |
| 198 | `` |
| 199 | `Feedback: {code_quality.feedback}` |
| 200 | `"""` |
| 201 | `` |
| 202 | `        execution_info = ""` |
| 203 | `        if execution_result:` |
| 204 | `            success = execution_result.get("success", False)` |
| 205 | `            execution_info = f"""` |
| 206 | `Execution: {'Success' if success else 'Failed'}` |
| 207 | `Output: {execution_result.get('stdout', 'No output')[:200]}` |
| 208 | `"""` |
| 209 | `` |
| 210 | `        prompt = f"""Generate a natural, conversational feedback message for the candidate about their code submission.` |
| 211 | `` |
| 212 | `{quality_summary}` |
| 213 | `{execution_info}` |
| 214 | `` |
| 215 | `Create a message that:` |
| 216 | `- Acknowledges strengths (if any)` |
| 217 | `- Provides constructive feedback on improvements` |
| 218 | `- Is encouraging and supportive` |
| 219 | `- Sounds natural and conversational` |
| 220 | `- Is concise (2-3 sentences)` |
| 221 | `` |
| 222 | `Return ONLY the feedback message, no prefix or explanation."""` |
| 223 | `` |
| 224 | `        try:` |
| 225 | `            response = await client.chat.completions.create(` |
| 226 | `                model=settings.GROQ_LLM_MODEL,` |
| 227 | `                messages=[` |
| 228 | `                    {` |
| 229 | `                        "role": "system",` |
| 230 | `                        "content": "You are a friendly, supportive interviewer providing code feedback. Be encouraging and constructive.",` |
| 231 | `                    },` |
| 232 | `                    {"role": "user", "content": prompt},` |
| 233 | `                ],` |
| 234 | `                temperature=0.7,` |
| 235 | `            )` |
| 236 | `` |
| 237 | `            return response.choices[0].message.content.strip()` |
| 238 | `` |
| 239 | `        except Exception:` |
| 240 | `            if code_quality.quality_score &gt;= 0.7:` |
| 241 | `                return "Great work on your code! I can see you've put thought into the solution. Let's discuss a few areas where we could refine it further."` |
| 242 | `            elif code_quality.quality_score &gt;= 0.5:` |
| 243 | `                return "Thanks for sharing your code! I can see some good ideas here. Let's talk through a few improvements that could make it even better."` |
| 244 | `            else:` |
| 245 | `                return "I appreciate you sharing your code. Let's work through this together and discuss some ways we could improve the approach."` |
| 246 | `` |
| 247 | `    async def generate_adaptive_question(` |
| 248 | `        self,` |
| 249 | `        code_quality: CodeQuality,` |
| 250 | `        execution_result: Optional[dict] = None,` |
| 251 | `        conversation_context: Optional[str] = None,` |
| 252 | `    ) -&gt; str:` |
| 253 | `        """` |
| 254 | `        Generate an adaptive follow-up question based on code quality analysis.` |
| 255 | `` |
| 256 | `        Args:` |
| 257 | `            code_quality: Code quality analysis results` |
| 258 | `            execution_result: Optional execution result` |
| 259 | `            conversation_context: Optional conversation context` |
| 260 | `` |
| 261 | `        Returns:` |
| 262 | `            Natural language follow-up question` |
| 263 | `        """` |
| 264 | `        client = self._get_openai_client()` |
| 265 | `` |
| 266 | `        quality_summary = f"""` |
| 267 | `Code Quality Analysis:` |
| 268 | `- Overall Score: {code_quality.quality_score:.2f}/1.0` |
| 269 | `- Correctness: {code_quality.correctness_score:.2f}/1.0` |
| 270 | `- Efficiency: {code_quality.efficiency_score:.2f}/1.0` |
| 271 | `- Readability: {code_quality.readability_score:.2f}/1.0` |
| 272 | `- Best Practices: {code_quality.best_practices_score:.2f}/1.0` |
| 273 | `` |
| 274 | `Strengths: {', '.join(code_quality.strengths) if code_quality.strengths else 'None identified'}` |
| 275 | `Weaknesses: {', '.join(code_quality.weaknesses) if code_quality.weaknesses else 'None identified'}` |
| 276 | `Suggestions: {', '.join(code_quality.suggestions[:3]) if code_quality.suggestions else 'None'}` |
| 277 | `"""` |
| 278 | `` |
| 279 | `        execution_info = ""` |
| 280 | `        if execution_result:` |
| 281 | `            success = execution_result.get("success", False)` |
| 282 | `            execution_info = f"""` |
| 283 | `Execution: {'Success' if success else 'Failed'}` |
| 284 | `"""` |
| 285 | `` |
| 286 | `        context_info = ""` |
| 287 | `        if conversation_context:` |
| 288 | `            context_info = f"""` |
| 289 | `Conversation Context:` |
| 290 | `{conversation_context[:300]}` |
| 291 | `"""` |
| 292 | `` |
| 293 | `        prompt = f"""Generate a natural, conversational follow-up question based on the code review.` |
| 294 | `` |
| 295 | `{quality_summary}` |
| 296 | `{execution_info}` |
| 297 | `{context_info}` |
| 298 | `` |
| 299 | `Generate ONE simple, focused follow-up question that:` |
| 300 | `- Builds on the code review feedback naturally` |
| 301 | `- Is relevant to weaknesses or suggestions identified` |
| 302 | `- Encourages deeper thinking or improvement` |
| 303 | `- Is conversational and engaging` |
| 304 | `` |
| 305 | `Examples:` |
| 306 | `- "How would you handle edge cases like empty input or negative numbers?"` |
| 307 | `- "What would you do differently if you needed to optimize this for large datasets?"` |
| 308 | `- "Can you walk me through how you would test this function?"` |
| 309 | `` |
| 310 | `Return ONLY the question, no prefix or explanation."""` |
| 311 | `` |
| 312 | `        try:` |
| 313 | `            response = await client.chat.completions.create(` |
| 314 | `                model=settings.GROQ_LLM_MODEL,` |
| 315 | `                messages=[` |
| 316 | `                    {` |
| 317 | `                        "role": "system",` |
| 318 | `                        "content": "You are an expert interviewer asking follow-up questions after code review. Be conversational and natural. Prefer single, focused questions for clarity, but compound questions (with 'and') are acceptable when exploring related technical aspects naturally.",` |
| 319 | `                    },` |
| 320 | `                    {"role": "user", "content": prompt},` |
| 321 | `                ],` |
| 322 | `                temperature=0.6,` |
| 323 | `            )` |
| 324 | `` |
| 325 | `            return response.choices[0].message.content.strip()` |
| 326 | `` |
| 327 | `        except Exception:` |
| 328 | `            if code_quality.quality_score &gt;= 0.7:` |
| 329 | `                return "How would you optimize this solution for better performance?"` |
| 330 | `            elif code_quality.quality_score &gt;= 0.5:` |
| 331 | `                return "What edge cases should we consider for this code?"` |
| 332 | `            else:` |
| 333 | `                return "Can you walk me through your thought process for this approach?"` |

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
