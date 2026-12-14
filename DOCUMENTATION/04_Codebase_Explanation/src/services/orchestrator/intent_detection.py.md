# File: `src/services/orchestrator/intent_detection.py`

## 1. File Path

- Repository path: `src/services/orchestrator/intent_detection.py`
- Source file line count: 153

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `from typing import TYPE_CHECKING` |
| 6 | `from openai import AsyncOpenAI` |
| 7 | `from src.services.orchestrator.types import InterviewState, UserIntent, UserIntentDetection` |
| 8 | `from src.services.orchestrator.context_builders import build_conversation_context` |
| 9 | `from src.services.orchestrator.llm_helpers import LLMHelper` |
| 14 | `from src.services.logging.interview_logger import InterviewLogger` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 17 | Async function | `detect_user_intent` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""User intent detection for interview orchestrator."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `from typing import TYPE_CHECKING` |
| 5 | `` |
| 6 | `from openai import AsyncOpenAI` |
| 7 | `from src.services.orchestrator.types import InterviewState, UserIntent, UserIntentDetection` |
| 8 | `from src.services.orchestrator.context_builders import build_conversation_context` |
| 9 | `from src.services.orchestrator.llm_helpers import LLMHelper` |
| 10 | `` |
| 11 | `logger = logging.getLogger(__name__)` |
| 12 | `` |
| 13 | `if TYPE_CHECKING:` |
| 14 | `    from src.services.logging.interview_logger import InterviewLogger` |
| 15 | `` |
| 16 | `` |
| 17 | `async def detect_user_intent(` |
| 18 | `    state: InterviewState,` |
| 19 | `    openai_client: AsyncOpenAI,` |
| 20 | `    interview_logger=None` |
| 21 | `) -&gt; InterviewState:` |
| 22 | `    """Detect user intent from their last response.` |
| 23 | `` |
| 24 | `    Returns state updates (no mutations) following LangGraph principles.` |
| 25 | `    """` |
| 26 | `    last_response = state.get("last_response")` |
| 27 | `    if not last_response:` |
| 28 | `        return {` |
| 29 | `            "active_user_request": None,` |
| 30 | `        }` |
| 31 | `` |
| 32 | `    # Build conversation context - use last 10 messages instead of character limit` |
| 33 | `    conversation_history = state.get("conversation_history", [])` |
| 34 | `    recent_messages = conversation_history[-10:] if len(` |
| 35 | `        conversation_history) &gt; 10 else conversation_history` |
| 36 | `    recent_context = "\n".join([` |
| 37 | `        f"{msg.get('role', 'unknown').upper()}: {msg.get('content', '')}"` |
| 38 | `        for msg in recent_messages` |
| 39 | `    ])` |
| 40 | `` |
| 41 | `    # Get the last question asked` |
| 42 | `    last_question = ""` |
| 43 | `    for msg in reversed(recent_messages):` |
| 44 | `        if msg.get("role") == "assistant":` |
| 45 | `            last_question = msg.get("content", "")` |
| 46 | `            break` |
| 47 | `` |
| 48 | `    prompt = f"""Analyze the user's response to identify their TRUE INTENT. Focus on their GOAL, not keywords.` |
| 49 | `` |
| 50 | `CONVERSATION (last 10 messages):` |
| 51 | `{recent_context}` |
| 52 | `` |
| 53 | `LAST QUESTION: {last_question if last_question else "None (initial greeting)"}` |
| 54 | `USER RESPONSE: "{last_response}"` |
| 55 | `` |
| 56 | `INTENT TYPES (choose the user's GOAL):` |
| 57 | `` |
| 58 | `1. **write_code** - User wants to CREATE/WRITE code to demonstrate skills` |
| 59 | `   Examples: "I'd like to write code", "Can I show you my approach?", "Let me code something"` |
| 60 | `   NOT: Just mentioning code in an answer` |
| 61 | `` |
| 62 | `2. **review_code** - User wants to SHARE/DISCUSS existing code` |
| 63 | `   Examples: "Here's my code", "Can you review this?", "I have code to show"` |
| 64 | `   NOT: Asking to write new code` |
| 65 | `` |
| 66 | `3. **change_topic** - User wants to REDIRECT to a different topic` |
| 67 | `   Examples: "Actually, let's talk about X", "Can we discuss Y instead?", "What about Z?"` |
| 68 | `   KEY: Look for explicit redirection, not just a different answer` |
| 69 | `` |
| 70 | `4. **clarify** - User is CONFUSED and needs help understanding` |
| 71 | `   Examples: "What do you mean?", "I don't understand", "Can you clarify?"` |
| 72 | `   NOT: Just asking a follow-up question` |
| 73 | `` |
| 74 | `5. **technical_assessment** - User wants different interview format (coding questions)` |
| 75 | `   Examples: "Give me coding questions", "I want technical assessment"` |
| 76 | `` |
| 77 | `6. **stop** - User wants to END the interview` |
| 78 | `   Examples: "Let's stop", "That's enough", "I want to end"` |
| 79 | `` |
| 80 | `7. **continue** - User is AFFIRMING willingness to continue` |
| 81 | `   Examples: "Yes", "Sure", "Okay", "Go ahead"` |
| 82 | `` |
| 83 | `8. **no_intent** - User is just ANSWERING normally (default)` |
| 84 | `   Examples: Normal responses providing information` |
| 85 | `` |
| 86 | `DECISION FRAMEWORK:` |
| 87 | `1. What is the user's GOAL? (DO something / SAY something / CHANGE something)` |
| 88 | `2. What happens if we IGNORE this? (Breaks flow = request / Fine = answer)` |
| 89 | `3. Does it require ACTION? (Yes = specific intent / No = no_intent)` |
| 90 | `` |
| 91 | `EDGE CASES:` |
| 92 | `- User asks question back → clarify (if confused) or no_intent (if natural follow-up)` |
| 93 | `- User mentions code in answer → no_intent (unless explicitly requesting to show/write code)` |
| 94 | `- User says "I don't know" → clarify (if confused) or no_intent (if just answering)` |
| 95 | `- Multiple intents possible → Choose the one requiring ACTION` |
| 96 | `` |
| 97 | `EXAMPLES:` |
| 98 | `Q: "What challenges did you face?" → A: "Actually, let's talk about leadership" → change_topic (0.95)` |
| 99 | `Q: "Tell me about your project" → A: "I'd like to write code to show you" → write_code (0.9)` |
| 100 | `Q: "How did you solve that?" → A: "What do you mean by 'solve'?" → clarify (0.9)` |
| 101 | `Q: "What tools did you use?" → A: "Python, Docker, Kubernetes" → no_intent (0.9)` |
| 102 | `Q: "Tell me about microservices" → A: "I built them with Go. Can I show you the code?" → review_code (0.85)` |
| 103 | `` |
| 104 | `CONFIDENCE:` |
| 105 | `- 0.9+: Very clear, explicit request` |
| 106 | `- 0.7-0.89: Clear but some ambiguity` |
| 107 | `- &lt;0.7: Ambiguous → use no_intent` |
| 108 | `` |
| 109 | `METADATA FORMAT (dict, not string):` |
| 110 | `- change_topic: {{"topic": "leadership", "redirected_from": "challenges"}}` |
| 111 | `- write_code/review_code: {{"language": "python", "context": "project_demo"}}` |
| 112 | `- clarify: {{"unclear_term": "solve", "question_about": "last_question"}}` |
| 113 | `- Otherwise: {{}} (empty dict)` |
| 114 | `` |
| 115 | `Return: intent_type, confidence (0.0-1.0), reasoning (brief), metadata (dict)"""` |
| 116 | `` |
| 117 | `    try:` |
| 118 | `        # openai_client is already patched with instructor in langgraph_orchestrator` |
| 119 | `        llm_helper = LLMHelper(openai_client)` |
| 120 | `        detection = await llm_helper.call_llm_with_instructor(` |
| 121 | `            system_prompt="You are an expert at understanding human intent through conversation analysis. Your job is to identify what the user is TRYING TO ACCOMPLISH, not match keywords. Think about their GOAL, their PURPOSE, and what ACTION they want. Consider the conversation context, the flow, and what would happen if their intent was ignored. Be thoughtful and holistic in your analysis.",` |
| 122 | `            user_prompt=prompt,` |
| 123 | `            response_model=UserIntentDetection,` |
| 124 | `            temperature=0.2,` |
| 125 | `        )` |
| 126 | `` |
| 127 | `        # Store intent` |
| 128 | `        intent: UserIntent = {` |
| 129 | `            "type": detection.intent_type,` |
| 130 | `            "confidence": detection.confidence,` |
| 131 | `            "extracted_from": last_response,` |
| 132 | `            "turn": state["turn_count"],` |
| 133 | `            "metadata": detection.metadata,` |
| 134 | `        }` |
| 135 | `` |
| 136 | `        # Return state updates (no mutations)` |
| 137 | `        updates = {` |
| 138 | `            "detected_intents": [intent],  # Reducer will append` |
| 139 | `        }` |
| 140 | `` |
| 141 | `        # Set active request if confidence is high` |
| 142 | `        if detection.confidence &gt; 0.7:` |
| 143 | `            updates["active_user_request"] = intent` |
| 144 | `        else:` |
| 145 | `            updates["active_user_request"] = None` |
| 146 | `` |
| 147 | `        return updates` |
| 148 | `` |
| 149 | `    except Exception as e:` |
| 150 | `        logger.warning(f"Failed to detect user intent: {e}")` |
| 151 | `        return {` |
| 152 | `            "active_user_request": None,` |
| 153 | `        }` |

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
