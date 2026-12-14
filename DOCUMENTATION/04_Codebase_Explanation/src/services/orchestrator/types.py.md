# File: `src/services/orchestrator/types.py`

## 1. File Path

- Repository path: `src/services/orchestrator/types.py`
- Source file line count: 160

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import operator` |
| 4 | `from typing import TypedDict, Literal, Optional, Annotated, NotRequired` |
| 5 | `from pydantic import BaseModel, Field` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 12 | Class | `QuestionRecord` |
| 23 | Class | `UserIntent` |
| 36 | Class | `SandboxState` |
| 51 | Class | `InterviewState` |
| 123 | Class | `UserIntentDetection` |
| 136 | Class | `NextActionDecision` |
| 146 | Class | `QuestionGeneration` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Type definitions for the interview orchestrator."""` |
| 2 | `` |
| 3 | `import operator` |
| 4 | `from typing import TypedDict, Literal, Optional, Annotated, NotRequired` |
| 5 | `from pydantic import BaseModel, Field` |
| 6 | `` |
| 7 | `` |
| 8 | `# ============================================================================` |
| 9 | `# STATE TYPES` |
| 10 | `# ============================================================================` |
| 11 | `` |
| 12 | `class QuestionRecord(TypedDict):` |
| 13 | `    """Record of a question asked during the interview."""` |
| 14 | `    id: str` |
| 15 | `    text: str` |
| 16 | `    source: str  # resume \| followup \| user_request` |
| 17 | `    resume_anchor: Optional[str]  # project_1, skill_python, etc.` |
| 18 | `    aspect: str  # challenges, impact, design, tradeoffs, implementation, etc.` |
| 19 | `    asked_at_turn: int` |
| 20 | `    reference_answer: NotRequired[str]  # concise expected answer/key points` |
| 21 | `` |
| 22 | `` |
| 23 | `class UserIntent(TypedDict):` |
| 24 | `    """Detected user intent from their response."""` |
| 25 | `    type: str  # technical_assessment \| change_topic \| clarify \| stop \| continue \| write_code \| review_code \| show_code \| no_intent` |
| 26 | `    confidence: float  # 0.0-1.0` |
| 27 | `    extracted_from: str  # raw text that triggered this intent` |
| 28 | `    turn: int` |
| 29 | `    metadata: Optional[dict]  # Additional context` |
| 30 | `` |
| 31 | `` |
| 32 | `# Simplified: Just track topics covered, no complex anchor/aspect/depth tracking` |
| 33 | `# The LLM can handle question generation without this complexity` |
| 34 | `` |
| 35 | `` |
| 36 | `class SandboxState(TypedDict):` |
| 37 | `    """State of code sandbox activity."""` |
| 38 | `    is_active: bool` |
| 39 | `    last_activity_ts: float  # Unix timestamp` |
| 40 | `    submissions: list[dict]  # Code submissions with results` |
| 41 | `    # struggling, confident, refactoring, idle, syntax_errors, rapid_iterations` |
| 42 | `    signals: list[str]` |
| 43 | `    initial_code: str  # Code provided by agent (exercise starter)` |
| 44 | `    exercise_description: str  # Problem description` |
| 45 | `    exercise_difficulty: str  # easy, medium, hard` |
| 46 | `    exercise_hints: list[str]  # Hints for the exercise` |
| 47 | `    last_code_snapshot: str  # Last code seen during polling` |
| 48 | `    last_poll_time: float  # Timestamp of last poll` |
| 49 | `` |
| 50 | `` |
| 51 | `class InterviewState(TypedDict):` |
| 52 | `    """Robust state schema for LangGraph interview workflow with reducers.` |
| 53 | `` |
| 54 | `    Fields annotated with operator.add use LangGraph reducers for append-only operations.` |
| 55 | `    This ensures state updates are atomic and prevents last-writer-wins bugs.` |
| 56 | `    """` |
| 57 | `    # Core identifiers` |
| 58 | `    interview_id: int` |
| 59 | `    user_id: int` |
| 60 | `    resume_id: int \| None` |
| 61 | `    candidate_name: str \| None  # User's name for personalization` |
| 62 | `    duration_minutes: NotRequired[int]` |
| 63 | `    remaining_minutes: NotRequired[float]` |
| 64 | `` |
| 65 | `    # Conversation - APPEND ONLY (uses reducer)` |
| 66 | `    turn_count: int` |
| 67 | `    conversation_history: Annotated[list[dict], operator.add]` |
| 68 | `` |
| 69 | `    # Questions tracking - APPEND ONLY (uses reducer)` |
| 70 | `    questions_asked: Annotated[list[QuestionRecord], operator.add]` |
| 71 | `    current_question: str \| None` |
| 72 | `    current_question_reference: NotRequired[str \| None]  # expected answer/key points` |
| 73 | `    question_style: NotRequired[str]  # mixed \| technical \| behavioral` |
| 74 | `` |
| 75 | `    # Resume understanding` |
| 76 | `    resume_structured: dict  # parsed resume data` |
| 77 | `    # Simple list of topics covered (e.g., ["Project X", "Python", "Team Leadership"])` |
| 78 | `    # NOTE: This is NOT a reducer field - topics are manually merged in nodes to allow deduplication` |
| 79 | `    topics_covered: list[str]` |
| 80 | `` |
| 81 | `    # Job context` |
| 82 | `    job_description: str \| None` |
| 83 | `` |
| 84 | `    # User intent - APPEND ONLY (uses reducer)` |
| 85 | `    detected_intents: Annotated[list[UserIntent], operator.add]` |
| 86 | `    active_user_request: UserIntent \| None` |
| 87 | `` |
| 88 | `    # Sandbox / code` |
| 89 | `    sandbox: SandboxState` |
| 90 | `` |
| 91 | `    # Flow control` |
| 92 | `    phase: str  # intro \| exploration \| technical \| closing` |
| 93 | `    last_node: str` |
| 94 | `    next_node: str \| None` |
| 95 | `` |
| 96 | `    # Runtime fields` |
| 97 | `    answer_quality: float` |
| 98 | `    answer_assessment: NotRequired[dict \| None]  # correctness + explanation` |
| 99 | `    answer_feedback: NotRequired[str \| None]  # spoken feedback for the last answer` |
| 100 | `    awaiting_answer: NotRequired[bool]  # True when the last action asked a question` |
| 101 | `    last_action: NotRequired[str \| None]  # action node that produced next_message` |
| 102 | `    next_message: str \| None  # AI's next message to send` |
| 103 | `    last_response: str \| None  # User's last response` |
| 104 | `    current_code: str \| None` |
| 105 | `    code_execution_result: dict \| None` |
| 106 | `    code_quality: dict \| None` |
| 107 | `    # APPEND ONLY (uses reducer)` |
| 108 | `    code_submissions: Annotated[list[dict], operator.add]` |
| 109 | `    feedback: dict \| None` |
| 110 | `` |
| 111 | `    # Conversation summary (for memory management)` |
| 112 | `    conversation_summary: str  # Summarized conversation for long interviews` |
| 113 | `` |
| 114 | `    # System` |
| 115 | `    # APPEND ONLY (uses reducer)` |
| 116 | `    checkpoints: Annotated[list[str], operator.add]` |
| 117 | `` |
| 118 | `` |
| 119 | `# ============================================================================` |
| 120 | `# PYDANTIC MODELS FOR LLM INTEGRATION` |
| 121 | `# ============================================================================` |
| 122 | `` |
| 123 | `class UserIntentDetection(BaseModel):` |
| 124 | `    """LLM-driven user intent detection."""` |
| 125 | `    intent_type: Literal[` |
| 126 | `        "write_code", "review_code", "technical_assessment", "change_topic",` |
| 127 | `        "clarify", "stop", "continue", "no_intent"` |
| 128 | `    ] = Field(..., description="Type of user intent")` |
| 129 | `    confidence: float = Field(..., ge=0.0, le=1.0,` |
| 130 | `                              description="Confidence score")` |
| 131 | `    reasoning: str = Field(..., description="Why this intent was detected")` |
| 132 | `    metadata: dict = Field(default_factory=dict,` |
| 133 | `                           description="Additional context")` |
| 134 | `` |
| 135 | `` |
| 136 | `class NextActionDecision(BaseModel):` |
| 137 | `    """LLM-driven decision on what to do next."""` |
| 138 | `    action: Literal[` |
| 139 | `        "greeting", "question", "followup", "closing",` |
| 140 | `        "evaluation", "sandbox_guidance", "code_review"` |
| 141 | `    ] = Field(..., description="What action to take next")` |
| 142 | `    reasoning: str = Field(...,` |
| 143 | `                           description="Brief reasoning for this decision")` |
| 144 | `` |
| 145 | `` |
| 146 | `class QuestionGeneration(BaseModel):` |
| 147 | `    """Generated question with metadata."""` |
| 148 | `    question: str = Field(..., description="The question text")` |
| 149 | `    reference_answer: str = Field(` |
| 150 | `        default="",` |
| 151 | `        description=(` |
| 152 | `            "Concise correct answer or key points used to check the candidate's answer. "` |
| 153 | `            "Leave empty for open-ended/behavioral questions."` |
| 154 | `        ),` |
| 155 | `    )` |
| 156 | `    resume_anchor: Optional[str] = Field(` |
| 157 | `        None, description="Which resume anchor this relates to")` |
| 158 | `    aspect: str = Field(...,` |
| 159 | `                        description="What aspect we're exploring (challenges, impact, etc.)")` |
| 160 | `    reasoning: str = Field(..., description="Why this question was chosen")` |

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
