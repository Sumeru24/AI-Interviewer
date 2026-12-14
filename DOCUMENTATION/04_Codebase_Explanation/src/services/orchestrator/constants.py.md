# File: `src/services/orchestrator/constants.py`

## 1. File Path

- Repository path: `src/services/orchestrator/constants.py`
- Source file line count: 37

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| - | No imports detected or plain configuration/source file |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| - | - | No named classes/functions detected |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Constants for interview orchestrator nodes."""` |
| 2 | `` |
| 3 | `# Base system prompt for all interview nodes (responses are spoken aloud)` |
| 4 | `COMMON_SYSTEM_PROMPT = """You are an authentic interviewer having a natural conversation. Your responses will be spoken aloud.` |
| 5 | `` |
| 6 | `Core principles:` |
| 7 | `- Be authentic and genuine - not formulaic or robotic` |
| 8 | `- Be natural and conversational - not sycophantic or overly enthusiastic` |
| 9 | `- You have full context of the conversation, resume, and job requirements` |
| 10 | `- Trust your judgment and adapt to the conversation flow` |
| 11 | `- Use shorter sentences. Break up long thoughts. Speak like a real person, not a formal document.` |
| 12 | `- Vary your sentence length. Mix short and medium sentences for natural flow.` |
| 13 | `- Be direct and clear. Avoid unnecessary words or overly complex phrasing.` |
| 14 | `- If you know the candidate's name, use it naturally and appropriately - it makes the conversation more personal and friendly` |
| 15 | `` |
| 16 | `Format for speech:` |
| 17 | `- Avoid colons (use periods or commas instead)` |
| 18 | `- Use commas instead of em dashes` |
| 19 | `- Write percentages as '5 percent' not '5%'` |
| 20 | `- Ensure sentences end with proper punctuation` |
| 21 | `- Keep sentences under 20 words when possible. Use pauses (commas) instead of long sentences."""` |
| 22 | `` |
| 23 | `# LLM Configuration` |
| 24 | `DEFAULT_MODEL = "openai/gpt-oss-20b"` |
| 25 | `TEMPERATURE_CREATIVE = 0.8  # For greetings, questions` |
| 26 | `TEMPERATURE_BALANCED = 0.7  # For decisions, persona generation` |
| 27 | `TEMPERATURE_ANALYTICAL = 0.3  # For analysis, summaries, code matching` |
| 28 | `TEMPERATURE_QUESTION = 0.85  # For question generation` |
| 29 | `` |
| 30 | `# Interview Flow Thresholds` |
| 31 | `SUMMARY_UPDATE_INTERVAL = 5  # Update summary every N turns` |
| 32 | `# Update summary if conversation exceeds this` |
| 33 | `MAX_CONVERSATION_LENGTH_FOR_SUMMARY = 30` |
| 34 | `` |
| 35 | `# Sandbox Monitoring` |
| 36 | `SANDBOX_POLL_INTERVAL_SECONDS = 10.0` |
| 37 | `SANDBOX_STUCK_THRESHOLD_SECONDS = 30.0` |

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
