# File: `src/services/analysis/response_analyzer.py`

## 1. File Path

- Repository path: `src/services/analysis/response_analyzer.py`
- Source file line count: 182

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Literal, Optional` |
| 4 | `import instructor` |
| 5 | `from pydantic import BaseModel, Field` |
| 7 | `from src.core.ai_client import create_ai_client` |
| 8 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 11 | Class | `AnswerQuality` |
| 62 | Class | `ResponseAnalyzer` |
| 65 | Function | `__init__` |
| 68 | Function | `_get_openai_client` |
| 74 | Async function | `analyze_answer` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for analyzing user responses during interviews."""` |
| 2 | `` |
| 3 | `from typing import Literal, Optional` |
| 4 | `import instructor` |
| 5 | `from pydantic import BaseModel, Field` |
| 6 | `` |
| 7 | `from src.core.ai_client import create_ai_client` |
| 8 | `from src.core.config import settings` |
| 9 | `` |
| 10 | `` |
| 11 | `class AnswerQuality(BaseModel):` |
| 12 | `    """Schema for answer quality analysis."""` |
| 13 | `` |
| 14 | `    quality_score: float = Field(` |
| 15 | `        ..., ge=0.0, le=1.0, description="Overall quality score (0-1)"` |
| 16 | `    )` |
| 17 | `    depth_score: float = Field(` |
| 18 | `        ..., ge=0.0, le=1.0, description="Answer depth/detail score (0-1)"` |
| 19 | `    )` |
| 20 | `    relevance_score: float = Field(` |
| 21 | `        ..., ge=0.0, le=1.0, description="Relevance to question score (0-1)"` |
| 22 | `    )` |
| 23 | `    completeness_score: float = Field(` |
| 24 | `        ..., ge=0.0, le=1.0, description="Completeness score (0-1)"` |
| 25 | `    )` |
| 26 | `    answer_status: Literal[` |
| 27 | `        "correct", "partially_correct", "incorrect", "open_ended", "no_answer"` |
| 28 | `    ] = Field(` |
| 29 | `        ...,` |
| 30 | `        description=(` |
| 31 | `            "Whether the answer is correct, partially correct, incorrect, "` |
| 32 | `            "open-ended with no single right answer, or the candidate did not answer."` |
| 33 | `        ),` |
| 34 | `    )` |
| 35 | `    model_answer: str = Field(` |
| 36 | `        default="",` |
| 37 | `        description="Short correct answer or key points expected for this question",` |
| 38 | `    )` |
| 39 | `    explanation: str = Field(` |
| 40 | `        default="",` |
| 41 | `        description="Brief explanation of why the answer is right or wrong",` |
| 42 | `    )` |
| 43 | `    spoken_feedback: str = Field(` |
| 44 | `        default="",` |
| 45 | `        description=(` |
| 46 | `            "1-2 short conversational sentences the interviewer should say about "` |
| 47 | `            "the answer. Must include the correct answer and explanation when the "` |
| 48 | `            "answer is wrong or missing. Never ask a question."` |
| 49 | `        ),` |
| 50 | `    )` |
| 51 | `    topics_mentioned: list[str] = Field(` |
| 52 | `        default_factory=list, description="Topics/skills mentioned in the answer"` |
| 53 | `    )` |
| 54 | `    needs_followup: bool = Field(` |
| 55 | `        ..., description="Whether a follow-up question is needed"` |
| 56 | `    )` |
| 57 | `    feedback: str = Field(` |
| 58 | `        ..., description="Brief feedback on the answer quality"` |
| 59 | `    )` |
| 60 | `` |
| 61 | `` |
| 62 | `class ResponseAnalyzer:` |
| 63 | `    """Service for analyzing interview responses."""` |
| 64 | `` |
| 65 | `    def __init__(self):` |
| 66 | `        self._openai_client = None` |
| 67 | `` |
| 68 | `    def _get_openai_client(self):` |
| 69 | `        if self._openai_client is None:` |
| 70 | `            client = create_ai_client()` |
| 71 | `            self._openai_client = instructor.patch(client)` |
| 72 | `        return self._openai_client` |
| 73 | `` |
| 74 | `    async def analyze_answer(` |
| 75 | `        self,` |
| 76 | `        question: str,` |
| 77 | `        answer: str,` |
| 78 | `        context: Optional[dict] = None,` |
| 79 | `        reference_answer: Optional[str] = None,` |
| 80 | `        question_style: Optional[str] = None,` |
| 81 | `    ) -&gt; AnswerQuality:` |
| 82 | `        """` |
| 83 | `        Analyze the quality and correctness of an answer.` |
| 84 | `` |
| 85 | `        Args:` |
| 86 | `            question: The question that was asked` |
| 87 | `            answer: The user's answer` |
| 88 | `            context: Optional context (resume data, conversation history)` |
| 89 | `            reference_answer: Optional expected answer/key points for factual questions` |
| 90 | `            question_style: mixed, technical, or behavioral` |
| 91 | `` |
| 92 | `        Returns:` |
| 93 | `            AnswerQuality object with scores, correctness, and spoken feedback` |
| 94 | `        """` |
| 95 | `        client = self._get_openai_client()` |
| 96 | `` |
| 97 | `        context_text = ""` |
| 98 | `        if context:` |
| 99 | `            resume_context = context.get("resume_context", {})` |
| 100 | `            if resume_context:` |
| 101 | `                context_text = f"""` |
| 102 | `Resume Context:` |
| 103 | `- Profile: {resume_context.get('profile', 'N/A')[:200]}` |
| 104 | `- Experience: {resume_context.get('experience', 'N/A')[:200]}` |
| 105 | `- Education: {resume_context.get('education', 'N/A')[:200]}` |
| 106 | `"""` |
| 107 | `` |
| 108 | `        reference_text = (reference_answer or "").strip()` |
| 109 | `        style_text = (question_style or "mixed").strip()` |
| 110 | `` |
| 111 | `        prompt = f"""Analyze this interview answer.` |
| 112 | `` |
| 113 | `QUESTION:` |
| 114 | `{question}` |
| 115 | `` |
| 116 | `REFERENCE ANSWER / KEY POINTS:` |
| 117 | `{reference_text if reference_text else "Not provided"}` |
| 118 | `` |
| 119 | `QUESTION STYLE: {style_text}` |
| 120 | `` |
| 121 | `CANDIDATE ANSWER:` |
| 122 | `{answer}` |
| 123 | `{context_text}` |
| 124 | `` |
| 125 | `Decide the answer_status:` |
| 126 | `1. "no_answer" if the candidate said they don't know, gave no real answer, or only said something like "skip".` |
| 127 | `2. "correct", "partially_correct", or "incorrect" if the question has a factual/technical answer, or a reference answer is provided. Judge accuracy against the reference and the question.` |
| 128 | `3. "open_ended" if this is a behavioral/experience question with no single correct answer.` |
| 129 | `` |
| 130 | `Then write spoken_feedback as 1-2 short conversational sentences, under 45 words, suitable for text-to-speech:` |
| 131 | `- correct: confirm it is correct and briefly explain why.` |
| 132 | `- partially_correct: acknowledge what is right, add the missing key point, and briefly explain.` |
| 133 | `- incorrect: gently say it is not quite right, give the short correct answer, then a one-sentence explanation.` |
| 134 | `- no_answer: say it is okay, give the short correct answer, then a one-sentence explanation.` |
| 135 | `- open_ended: give one specific, constructive comment about the answer. Do NOT call it correct or incorrect.` |
| 136 | `` |
| 137 | `Rules for spoken_feedback:` |
| 138 | `- Be honest. Never mark a wrong answer as correct.` |
| 139 | `- Do not repeat the candidate's full answer.` |
| 140 | `- Do not ask a question.` |
| 141 | `- Keep it natural and direct, like a real interviewer speaking.` |
| 142 | `- If the answer is wrong or missing, the correct answer must appear in spoken_feedback.` |
| 143 | `` |
| 144 | `Also return the short model_answer, a brief explanation, quality scores, topics mentioned, and whether a follow-up would be useful."""` |
| 145 | `` |
| 146 | `        try:` |
| 147 | `            result = await client.chat.completions.create(` |
| 148 | `                model=settings.GROQ_LLM_MODEL,` |
| 149 | `                response_model=AnswerQuality,` |
| 150 | `                messages=[` |
| 151 | `                    {` |
| 152 | `                        "role": "system",` |
| 153 | `                        "content": (` |
| 154 | `                            "You are an expert interviewer analyzing candidate answers. "` |
| 155 | `                            "Be accurate and honest about correctness, and give brief, "` |
| 156 | `                            "spoken-style feedback."` |
| 157 | `                        ),` |
| 158 | `                    },` |
| 159 | `                    {"role": "user", "content": prompt},` |
| 160 | `                ],` |
| 161 | `                temperature=0.3,` |
| 162 | `            )` |
| 163 | `` |
| 164 | `            return result` |
| 165 | `` |
| 166 | `        except Exception as e:` |
| 167 | `            # Return default quality on error` |
| 168 | `            return AnswerQuality(` |
| 169 | `                quality_score=0.5,` |
| 170 | `                depth_score=0.5,` |
| 171 | `                relevance_score=0.5,` |
| 172 | `                completeness_score=0.5,` |
| 173 | `                answer_status="open_ended",` |
| 174 | `                model_answer="",` |
| 175 | `                explanation="",` |
| 176 | `                spoken_feedback="",` |
| 177 | `                topics_mentioned=[],` |
| 178 | `                needs_followup=True,` |
| 179 | `                feedback="Unable to analyze answer quality.",` |
| 180 | `            )` |
| 181 | `` |
| 182 | `` |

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
