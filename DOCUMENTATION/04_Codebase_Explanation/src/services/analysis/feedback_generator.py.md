# File: `src/services/analysis/feedback_generator.py`

## 1. File Path

- Repository path: `src/services/analysis/feedback_generator.py`
- Source file line count: 327

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Optional, List, Dict` |
| 4 | `import instructor` |
| 5 | `from pydantic import BaseModel, Field` |
| 7 | `from src.core.ai_client import create_ai_client` |
| 8 | `from src.core.config import settings` |
| 267 | `import logging` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 11 | Class | `SkillFeedback` |
| 21 | Class | `InterviewFeedback` |
| 93 | Class | `FeedbackGenerator` |
| 96 | Function | `__init__` |
| 99 | Function | `_get_openai_client` |
| 105 | Async function | `generate_feedback` |
| 297 | Function | `_build_conversation_summary` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for generating comprehensive interview feedback with skill-specific breakdowns."""` |
| 2 | `` |
| 3 | `from typing import Optional, List, Dict` |
| 4 | `import instructor` |
| 5 | `from pydantic import BaseModel, Field` |
| 6 | `` |
| 7 | `from src.core.ai_client import create_ai_client` |
| 8 | `from src.core.config import settings` |
| 9 | `` |
| 10 | `` |
| 11 | `class SkillFeedback(BaseModel):` |
| 12 | `    """Schema for individual skill feedback."""` |
| 13 | `    strengths: List[str] = Field(` |
| 14 | `        default_factory=list, description="2-3 specific strengths for this skill")` |
| 15 | `    weaknesses: List[str] = Field(` |
| 16 | `        default_factory=list, description="2-3 specific areas for improvement for this skill")` |
| 17 | `    recommendations: List[str] = Field(` |
| 18 | `        default_factory=list, description="2-3 specific recommendations for this skill")` |
| 19 | `` |
| 20 | `` |
| 21 | `class InterviewFeedback(BaseModel):` |
| 22 | `    """Schema for comprehensive interview feedback with skill breakdowns."""` |
| 23 | `` |
| 24 | `    overall_score: Optional[float] = Field(` |
| 25 | `        default=None, ge=0.0, le=1.0, description="Overall interview performance score (0-1)"` |
| 26 | `    )` |
| 27 | `    communication_score: Optional[float] = Field(` |
| 28 | `        default=None, ge=0.0, le=1.0, description="Communication quality score (0-1)"` |
| 29 | `    )` |
| 30 | `    technical_score: Optional[float] = Field(` |
| 31 | `        default=None, ge=0.0, le=1.0, description="Technical knowledge score (0-1)"` |
| 32 | `    )` |
| 33 | `    problem_solving_score: Optional[float] = Field(` |
| 34 | `        default=None, ge=0.0, le=1.0, description="Problem-solving ability score (0-1)"` |
| 35 | `    )` |
| 36 | `    code_quality_score: Optional[float] = Field(` |
| 37 | `        default=None, ge=0.0, le=1.0, description="Code quality score (0-1, null if no code submitted)"` |
| 38 | `    )` |
| 39 | `` |
| 40 | `    # Skill-specific feedback` |
| 41 | `    communication_feedback: SkillFeedback = Field(` |
| 42 | `        default_factory=lambda: SkillFeedback(),` |
| 43 | `        description="Communication-specific feedback"` |
| 44 | `    )` |
| 45 | `    technical_feedback: SkillFeedback = Field(` |
| 46 | `        default_factory=lambda: SkillFeedback(),` |
| 47 | `        description="Technical-specific feedback"` |
| 48 | `    )` |
| 49 | `    problem_solving_feedback: SkillFeedback = Field(` |
| 50 | `        default_factory=lambda: SkillFeedback(),` |
| 51 | `        description="Problem-solving-specific feedback"` |
| 52 | `    )` |
| 53 | `    code_quality_feedback: SkillFeedback = Field(` |
| 54 | `        default_factory=lambda: SkillFeedback(),` |
| 55 | `        description="Code quality-specific feedback (empty if no code)"` |
| 56 | `    )` |
| 57 | `` |
| 58 | `    # Skill-specific breakdowns (for backward compatibility)` |
| 59 | `    skill_breakdown: Dict[str, Dict] = Field(` |
| 60 | `        default_factory=dict,` |
| 61 | `        description="Detailed breakdown per skill with strengths, weaknesses, and recommendations"` |
| 62 | `    )` |
| 63 | `` |
| 64 | `    # Global feedback (for backward compatibility)` |
| 65 | `    strengths: List[str] = Field(` |
| 66 | `        default_factory=list, description="Key strengths demonstrated (global)"` |
| 67 | `    )` |
| 68 | `    weaknesses: List[str] = Field(` |
| 69 | `        default_factory=list, description="Areas for improvement (global)"` |
| 70 | `    )` |
| 71 | `` |
| 72 | `    summary: str = Field(` |
| 73 | `        ..., description="Overall interview summary"` |
| 74 | `    )` |
| 75 | `    detailed_feedback: str = Field(` |
| 76 | `        ..., description="Detailed feedback on performance"` |
| 77 | `    )` |
| 78 | `    recommendations: List[str] = Field(` |
| 79 | `        default_factory=list, description="Actionable recommendations for improvement (global)"` |
| 80 | `    )` |
| 81 | `` |
| 82 | `    topics_covered: List[str] = Field(` |
| 83 | `        default_factory=list, description="Topics discussed during interview"` |
| 84 | `    )` |
| 85 | `    code_submissions_count: int = Field(` |
| 86 | `        default=0, description="Number of code submissions"` |
| 87 | `    )` |
| 88 | `    average_code_quality: float = Field(` |
| 89 | `        default=0.0, description="Average code quality score"` |
| 90 | `    )` |
| 91 | `` |
| 92 | `` |
| 93 | `class FeedbackGenerator:` |
| 94 | `    """Service for generating comprehensive interview feedback with skill-specific insights."""` |
| 95 | `` |
| 96 | `    def __init__(self):` |
| 97 | `        self._openai_client = None` |
| 98 | `` |
| 99 | `    def _get_openai_client(self):` |
| 100 | `        if self._openai_client is None:` |
| 101 | `            client = create_ai_client()` |
| 102 | `            self._openai_client = instructor.patch(client)` |
| 103 | `        return self._openai_client` |
| 104 | `` |
| 105 | `    async def generate_feedback(` |
| 106 | `        self,` |
| 107 | `        conversation_history: List[dict],` |
| 108 | `        resume_context: Optional[dict] = None,` |
| 109 | `        code_submissions: Optional[List[dict]] = None,` |
| 110 | `        topics_covered: Optional[List[str]] = None,` |
| 111 | `        job_description: Optional[str] = None,` |
| 112 | `    ) -&gt; InterviewFeedback:` |
| 113 | `        """` |
| 114 | `        Generate comprehensive interview feedback with skill-specific breakdowns.` |
| 115 | `` |
| 116 | `        Args:` |
| 117 | `            conversation_history: List of conversation messages` |
| 118 | `            resume_context: Resume context (optional)` |
| 119 | `            code_submissions: List of code submissions with quality scores (optional)` |
| 120 | `            topics_covered: List of topics discussed (optional)` |
| 121 | `            job_description: Job description/requirements (optional)` |
| 122 | `` |
| 123 | `        Returns:` |
| 124 | `            InterviewFeedback object with comprehensive analysis and skill breakdowns` |
| 125 | `        """` |
| 126 | `        client = self._get_openai_client()` |
| 127 | `` |
| 128 | `        conversation_summary = self._build_conversation_summary(` |
| 129 | `            conversation_history)` |
| 130 | `` |
| 131 | `        resume_summary = ""` |
| 132 | `        if resume_context:` |
| 133 | `            resume_summary = f"""` |
| 134 | `Resume Context:` |
| 135 | `- Profile: {resume_context.get('profile', 'N/A')[:200]}` |
| 136 | `- Experience: {resume_context.get('experience', 'N/A')[:300]}` |
| 137 | `- Education: {resume_context.get('education', 'N/A')[:200]}` |
| 138 | `"""` |
| 139 | `` |
| 140 | `        code_analysis = ""` |
| 141 | `        code_submissions_count = 0` |
| 142 | `        average_code_quality = 0.0` |
| 143 | `` |
| 144 | `        if code_submissions:` |
| 145 | `            code_submissions_count = len(code_submissions)` |
| 146 | `            quality_scores = [` |
| 147 | `                sub.get("code_quality", {}).get("quality_score", 0.0)` |
| 148 | `                for sub in code_submissions` |
| 149 | `                if sub.get("code_quality", {}).get("quality_score")` |
| 150 | `            ]` |
| 151 | `            if quality_scores:` |
| 152 | `                average_code_quality = sum(` |
| 153 | `                    quality_scores) / len(quality_scores)` |
| 154 | `` |
| 155 | `            code_analysis = f"""` |
| 156 | `Code Submissions: {code_submissions_count}` |
| 157 | `Average Code Quality: {average_code_quality:.2f}/1.0` |
| 158 | `"""` |
| 159 | `            if code_submissions:` |
| 160 | `                latest = code_submissions[-1]` |
| 161 | `                latest_quality = latest.get("code_quality", {})` |
| 162 | `                code_analysis += f"""` |
| 163 | `Latest Code Quality:` |
| 164 | `- Correctness: {latest_quality.get('correctness_score', 0):.2f}` |
| 165 | `- Efficiency: {latest_quality.get('efficiency_score', 0):.2f}` |
| 166 | `- Readability: {latest_quality.get('readability_score', 0):.2f}` |
| 167 | `- Best Practices: {latest_quality.get('best_practices_score', 0):.2f}` |
| 168 | `"""` |
| 169 | `` |
| 170 | `        topics_list = topics_covered or []` |
| 171 | `` |
| 172 | `        job_context = ""` |
| 173 | `        if job_description:` |
| 174 | `            job_context = f"""` |
| 175 | `Job Requirements:` |
| 176 | `{job_description[:500]}` |
| 177 | `` |
| 178 | `"""` |
| 179 | `` |
| 180 | `        # Combined prompt for single LLM call` |
| 181 | `        combined_prompt = f"""Generate comprehensive interview feedback.` |
| 182 | `` |
| 183 | `{job_context}{resume_summary}` |
| 184 | `` |
| 185 | `Conversation:` |
| 186 | `{conversation_summary}` |
| 187 | `` |
| 188 | `{code_analysis}` |
| 189 | `` |
| 190 | `Topics: {', '.join(topics_list) if topics_list else 'None'}` |
| 191 | `` |
| 192 | `Evaluate 4 skills (0-1 each):` |
| 193 | `1. Communication: clarity, articulation, engagement` |
| 194 | `2. Technical: depth, accuracy, expertise` |
| 195 | `3. Problem-Solving: approach, logic, creativity` |
| 196 | `4. Code Quality: correctness, efficiency, readability, best practices (0.0 if no code)` |
| 197 | `` |
| 198 | `For EACH skill separately, provide:` |
| 199 | `- communication_feedback: 2-3 strengths, 2-3 weaknesses, 2-3 recommendations specific to COMMUNICATION` |
| 200 | `- technical_feedback: 2-3 strengths, 2-3 weaknesses, 2-3 recommendations specific to TECHNICAL knowledge` |
| 201 | `- problem_solving_feedback: 2-3 strengths, 2-3 weaknesses, 2-3 recommendations specific to PROBLEM-SOLVING` |
| 202 | `- code_quality_feedback: 2-3 strengths, 2-3 weaknesses, 2-3 recommendations specific to CODE QUALITY (empty lists [] if no code submitted)` |
| 203 | `` |
| 204 | `Each skill's feedback must be UNIQUE and specific to that skill. Do NOT repeat the same feedback across skills.` |
| 205 | `` |
| 206 | `Calculate overall score (weighted: Communication 25%, Technical 30%, Problem-Solving 25%, Code Quality 20%).` |
| 207 | `` |
| 208 | `Provide:` |
| 209 | `- Summary (2-3 sentences)` |
| 210 | `- Detailed feedback (4-5 sentences)` |
| 211 | `- Overall strengths (2-3)` |
| 212 | `- Overall weaknesses (2-3)` |
| 213 | `- Overall recommendations (3-5)` |
| 214 | `` |
| 215 | `Be specific and reference actual examples from the conversation."""` |
| 216 | `` |
| 217 | `        try:` |
| 218 | `            result = await client.chat.completions.create(` |
| 219 | `                model=settings.GROQ_LLM_MODEL,` |
| 220 | `                response_model=InterviewFeedback,` |
| 221 | `                messages=[` |
| 222 | `                    {` |
| 223 | `                        "role": "system",` |
| 224 | `                        "content": "You are an expert interviewer providing comprehensive feedback. Be objective, specific, actionable. For code_quality: return empty lists [] when no code submitted, never 'N/A'.",` |
| 225 | `                    },` |
| 226 | `                    {"role": "user", "content": combined_prompt},` |
| 227 | `                ],` |
| 228 | `                temperature=0.3,` |
| 229 | `            )` |
| 230 | `` |
| 231 | `            # Build skill breakdown from skill-specific feedback` |
| 232 | `            skill_breakdown_dict = {` |
| 233 | `                "communication": {` |
| 234 | `                    "score": result.communication_score,` |
| 235 | `                    "strengths": result.communication_feedback.strengths,` |
| 236 | `                    "weaknesses": result.communication_feedback.weaknesses,` |
| 237 | `                    "recommendations": result.communication_feedback.recommendations,` |
| 238 | `                },` |
| 239 | `                "technical": {` |
| 240 | `                    "score": result.technical_score,` |
| 241 | `                    "strengths": result.technical_feedback.strengths,` |
| 242 | `                    "weaknesses": result.technical_feedback.weaknesses,` |
| 243 | `                    "recommendations": result.technical_feedback.recommendations,` |
| 244 | `                },` |
| 245 | `                "problem_solving": {` |
| 246 | `                    "score": result.problem_solving_score,` |
| 247 | `                    "strengths": result.problem_solving_feedback.strengths,` |
| 248 | `                    "weaknesses": result.problem_solving_feedback.weaknesses,` |
| 249 | `                    "recommendations": result.problem_solving_feedback.recommendations,` |
| 250 | `                },` |
| 251 | `                "code_quality": {` |
| 252 | `                    "score": result.code_quality_score if code_submissions_count &gt; 0 else 0.0,` |
| 253 | `                    "strengths": result.code_quality_feedback.strengths if code_submissions_count &gt; 0 else [],` |
| 254 | `                    "weaknesses": result.code_quality_feedback.weaknesses if code_submissions_count &gt; 0 else [],` |
| 255 | `                    "recommendations": result.code_quality_feedback.recommendations if code_submissions_count &gt; 0 else [],` |
| 256 | `                },` |
| 257 | `            }` |
| 258 | `` |
| 259 | `            result.skill_breakdown = skill_breakdown_dict` |
| 260 | `            result.code_submissions_count = code_submissions_count` |
| 261 | `            result.average_code_quality = average_code_quality` |
| 262 | `            result.topics_covered = topics_list` |
| 263 | `` |
| 264 | `            return result` |
| 265 | `` |
| 266 | `        except Exception as e:` |
| 267 | `            import logging` |
| 268 | `            logger = logging.getLogger(__name__)` |
| 269 | `            logger.error(f"Failed to generate feedback: {e}", exc_info=True)` |
| 270 | `` |
| 271 | `            # Fallback with honest unavailable scores. Never invent a neutral` |
| 272 | `            # 0.5 score when the analysis failed.` |
| 273 | `            skill_breakdown_dict = {` |
| 274 | `                "communication": {"score": None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 275 | `                "technical": {"score": None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 276 | `                "problem_solving": {"score": None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 277 | `                "code_quality": {"score": average_code_quality if code_submissions_count else None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 278 | `            }` |
| 279 | `` |
| 280 | `            return InterviewFeedback(` |
| 281 | `                overall_score=None,` |
| 282 | `                communication_score=None,` |
| 283 | `                technical_score=None,` |
| 284 | `                problem_solving_score=None,` |
| 285 | `                code_quality_score=None,` |
| 286 | `                skill_breakdown=skill_breakdown_dict,` |
| 287 | `                strengths=[],` |
| 288 | `                weaknesses=["Detailed feedback could not be generated for this interview"],` |
| 289 | `                summary="Interview completed. Detailed feedback could not be generated.",` |
| 290 | `                detailed_feedback="The feedback analysis did not complete successfully, so no scores are reported.",` |
| 291 | `                recommendations=["Review the interview transcript manually"],` |
| 292 | `                topics_covered=topics_list or [],` |
| 293 | `                code_submissions_count=code_submissions_count,` |
| 294 | `                average_code_quality=average_code_quality,` |
| 295 | `            )` |
| 296 | `` |
| 297 | `    def _build_conversation_summary(self, conversation_history: List[dict]) -&gt; str:` |
| 298 | `        """Build a summary of the conversation."""` |
| 299 | `        if not conversation_history:` |
| 300 | `            return "No conversation recorded."` |
| 301 | `` |
| 302 | `        user_messages = [` |
| 303 | `            msg.get("content", "") for msg in conversation_history` |
| 304 | `            if msg.get("role") == "user"` |
| 305 | `        ]` |
| 306 | `        assistant_messages = [` |
| 307 | `            msg.get("content", "") for msg in conversation_history` |
| 308 | `            if msg.get("role") == "assistant"` |
| 309 | `        ]` |
| 310 | `` |
| 311 | `        summary_parts = []` |
| 312 | `        summary_parts.append(f"Total Messages: {len(conversation_history)}")` |
| 313 | `        summary_parts.append(f"User Responses: {len(user_messages)}")` |
| 314 | `        summary_parts.append(` |
| 315 | `            f"Interviewer Questions: {len(assistant_messages)}")` |
| 316 | `` |
| 317 | `        if user_messages:` |
| 318 | `            summary_parts.append("\nSample User Responses:")` |
| 319 | `            for i, msg in enumerate(user_messages[:5], 1):` |
| 320 | `                summary_parts.append(f"{i}. {msg[:150]}...")` |
| 321 | `` |
| 322 | `        if assistant_messages:` |
| 323 | `            summary_parts.append("\nSample Interviewer Questions:")` |
| 324 | `            for i, msg in enumerate(assistant_messages[:5], 1):` |
| 325 | `                summary_parts.append(f"{i}. {msg[:150]}...")` |
| 326 | `` |
| 327 | `        return "\n".join(summary_parts)` |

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
