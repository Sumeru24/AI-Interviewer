# File: `src/services/orchestrator/graph.py`

## 1. File Path

- Repository path: `src/services/orchestrator/graph.py`
- Source file line count: 157

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 11 | `import logging` |
| 12 | `from typing import Literal, Tuple` |
| 13 | `from langgraph.graph import StateGraph, END` |
| 14 | `from langgraph.checkpoint.memory import MemorySaver` |
| 16 | `from src.services.orchestrator.types import InterviewState` |
| 17 | `from src.services.orchestrator.nodes import NodeHandler` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 22 | Function | `create_interview_graph` |
| 66 | Function | `route_from_ingest` |
| 131 | Function | `route_action_node` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""LangGraph StateGraph definition for interview orchestration.` |
| 2 | `` |
| 3 | `This module defines the explicit graph structure with edges and conditional routing.` |
| 4 | `Following LangGraph best practices:` |
| 5 | `- Explicit edges for deterministic flow` |
| 6 | `- Single writer for conversation_history (finalize_turn_node)` |
| 7 | `- Reducers for append-only fields` |
| 8 | `- Clear node boundaries` |
| 9 | `"""` |
| 10 | `` |
| 11 | `import logging` |
| 12 | `from typing import Literal, Tuple` |
| 13 | `from langgraph.graph import StateGraph, END` |
| 14 | `from langgraph.checkpoint.memory import MemorySaver` |
| 15 | `` |
| 16 | `from src.services.orchestrator.types import InterviewState` |
| 17 | `from src.services.orchestrator.nodes import NodeHandler` |
| 18 | `` |
| 19 | `logger = logging.getLogger(__name__)` |
| 20 | `` |
| 21 | `` |
| 22 | `def create_interview_graph(node_handler: NodeHandler) -&gt; Tuple[StateGraph, MemorySaver]:` |
| 23 | `    """Create the LangGraph StateGraph for interview orchestration.` |
| 24 | `` |
| 25 | `    Graph structure:` |
| 26 | `        START` |
| 27 | `          ↓` |
| 28 | `        ingest_input (if user input provided)` |
| 29 | `          ↓` |
| 30 | `        detect_intent` |
| 31 | `          ↓` |
| 32 | `        answer_evaluation` |
| 33 | `          ↓` |
| 34 | `        decide_next_action` |
| 35 | `          ↓ (conditional)` |
| 36 | `        [action nodes: greeting, question, followup, sandbox_guidance, code_review, evaluation, closing]` |
| 37 | `          ↓` |
| 38 | `        finalize_turn (writes conversation_history and updates summary)` |
| 39 | `          ↓` |
| 40 | `        END` |
| 41 | `` |
| 42 | `    Args:` |
| 43 | `        node_handler: NodeHandler instance with all dependencies` |
| 44 | `` |
| 45 | `    Returns:` |
| 46 | `        Compiled StateGraph ready for execution` |
| 47 | `    """` |
| 48 | `    graph = StateGraph(InterviewState)` |
| 49 | `` |
| 50 | `    graph.add_node("ingest_input", node_handler.ingest_input_node)` |
| 51 | `    graph.add_node("detect_intent", node_handler.detect_intent_node)` |
| 52 | `    graph.add_node("answer_evaluation", node_handler.answer_evaluation_node)` |
| 53 | `    graph.add_node("analyze_input", node_handler.analyze_input_node)` |
| 54 | `    graph.add_node("decide_next_action", node_handler.decide_next_action_node)` |
| 55 | `    graph.add_node("greeting", node_handler.greeting_node)` |
| 56 | `    graph.add_node("question", node_handler.question_node)` |
| 57 | `    graph.add_node("followup", node_handler.followup_node)` |
| 58 | `    graph.add_node("sandbox_guidance", node_handler.sandbox_guidance_node)` |
| 59 | `    graph.add_node("code_review", node_handler.code_review_node)` |
| 60 | `    graph.add_node("evaluation", node_handler.evaluation_node)` |
| 61 | `    graph.add_node("closing", node_handler.closing_node)` |
| 62 | `    graph.add_node("finalize_turn", node_handler.finalize_turn_node)` |
| 63 | `` |
| 64 | `    graph.set_entry_point("ingest_input")` |
| 65 | `` |
| 66 | `    def route_from_ingest(state: InterviewState) -&gt; Literal["greeting", "code_review", "analyze_input"]:` |
| 67 | `        """Route from ingest_input: greeting on first turn, code_review if code submitted, else detect_intent."""` |
| 68 | `        # Check if greeting already exists in conversation (prevents duplicates on state restore)` |
| 69 | `        has_greeting = False` |
| 70 | `        conv_history = state.get("conversation_history", [])` |
| 71 | `        if conv_history:` |
| 72 | `            for msg in conv_history:` |
| 73 | `                if msg.get("role") == "assistant" and msg.get("content"):` |
| 74 | `                    has_greeting = True` |
| 75 | `                    break` |
| 76 | `` |
| 77 | `        # Show greeting if it hasn't been shown yet (first turn and no greeting in history)` |
| 78 | `        if not has_greeting and state.get("turn_count", 0) == 0:` |
| 79 | `            return "greeting"` |
| 80 | `` |
| 81 | `        if state.get("current_code"):` |
| 82 | `            return "code_review"` |
| 83 | `` |
| 84 | `        return "analyze_input"` |
| 85 | `` |
| 86 | `    graph.add_conditional_edges(` |
| 87 | `        "ingest_input",` |
| 88 | `        route_from_ingest,` |
| 89 | `        {` |
| 90 | `            "greeting": "greeting",` |
| 91 | `            "code_review": "code_review",` |
| 92 | `            "analyze_input": "analyze_input",` |
| 93 | `        }` |
| 94 | `    )` |
| 95 | `` |
| 96 | `    # The combined analysis node runs intent detection and answer evaluation` |
| 97 | `    # concurrently, avoiding their cumulative latency on voice turns.` |
| 98 | `    graph.add_edge("analyze_input", "decide_next_action")` |
| 99 | `` |
| 100 | `    # route_action_node reads state["next_node"] set by decide_next_action_node` |
| 101 | `    graph.add_conditional_edges(` |
| 102 | `        "decide_next_action",` |
| 103 | `        route_action_node,` |
| 104 | `        {` |
| 105 | `            "greeting": "greeting",` |
| 106 | `            "question": "question",` |
| 107 | `            "followup": "followup",` |
| 108 | `            "sandbox_guidance": "sandbox_guidance",` |
| 109 | `            "code_review": "code_review",` |
| 110 | `            "evaluation": "evaluation",` |
| 111 | `            "closing": "closing",` |
| 112 | `        }` |
| 113 | `    )` |
| 114 | `` |
| 115 | `    graph.add_edge("greeting", "finalize_turn")` |
| 116 | `    graph.add_edge("question", "finalize_turn")` |
| 117 | `    graph.add_edge("followup", "finalize_turn")` |
| 118 | `    graph.add_edge("sandbox_guidance", "finalize_turn")` |
| 119 | `    graph.add_edge("code_review", "finalize_turn")` |
| 120 | `    graph.add_edge("evaluation", "finalize_turn")` |
| 121 | `    graph.add_edge("closing", "finalize_turn")` |
| 122 | `    graph.add_edge("finalize_turn", END)` |
| 123 | `` |
| 124 | `    # MemorySaver isolates state by thread_id, enabling concurrent interviews` |
| 125 | `    checkpointer = MemorySaver()` |
| 126 | `    compiled_graph = graph.compile(checkpointer=checkpointer)` |
| 127 | `` |
| 128 | `    return compiled_graph, checkpointer` |
| 129 | `` |
| 130 | `` |
| 131 | `def route_action_node(state: InterviewState) -&gt; Literal[` |
| 132 | `    "greeting", "question", "followup",` |
| 133 | `    "sandbox_guidance", "code_review", "evaluation", "closing"` |
| 134 | `]:` |
| 135 | `    """Route to action node based on next_node in state."""` |
| 136 | `    action = state.get("next_node")` |
| 137 | `` |
| 138 | `    if not action:` |
| 139 | `        logger.error(` |
| 140 | `            f"next_node is None or missing. State keys: {sorted(state.keys())}, "` |
| 141 | `            f"last_node: {state.get('last_node')}"` |
| 142 | `        )` |
| 143 | `        return "question"` |
| 144 | `` |
| 145 | `    valid_actions = [` |
| 146 | `        "greeting", "question", "followup",` |
| 147 | `        "sandbox_guidance", "code_review", "evaluation", "closing"` |
| 148 | `    ]` |
| 149 | `` |
| 150 | `    if action not in valid_actions:` |
| 151 | `        logger.error(` |
| 152 | `            f"Invalid action '{action}', defaulting to question. "` |
| 153 | `            f"Valid actions: {valid_actions}"` |
| 154 | `        )` |
| 155 | `        return "question"` |
| 156 | `` |
| 157 | `    return action` |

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
