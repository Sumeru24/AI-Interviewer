# File: `src/services/orchestrator/nodes.py`

## 1. File Path

- Repository path: `src/services/orchestrator/nodes.py`
- Source file line count: 46

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 6 | `import logging` |
| 7 | `from typing import TYPE_CHECKING, Optional` |
| 8 | `from openai import AsyncOpenAI` |
| 10 | `from src.services.execution.sandbox_service import SandboxService` |
| 11 | `from src.services.orchestrator.action_nodes import ActionNodeMixin` |
| 12 | `from src.services.orchestrator.control_nodes import ControlNodeMixin` |
| 13 | `from src.services.orchestrator.llm_helpers import LLMHelper` |
| 18 | `from src.services.analysis.response_analyzer import ResponseAnalyzer` |
| 19 | `from src.services.analysis.code_analyzer import CodeAnalyzer` |
| 20 | `from src.services.analysis.feedback_generator import FeedbackGenerator` |
| 21 | `from src.services.logging.interview_logger import InterviewLogger` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 24 | Class | `NodeHandler` |
| 31 | Function | `__init__` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Node implementations for interview orchestrator.` |
| 2 | `` |
| 3 | `This module provides the NodeHandler class that combines action and control nodes.` |
| 4 | `"""` |
| 5 | `` |
| 6 | `import logging` |
| 7 | `from typing import TYPE_CHECKING, Optional` |
| 8 | `from openai import AsyncOpenAI` |
| 9 | `` |
| 10 | `from src.services.execution.sandbox_service import SandboxService` |
| 11 | `from src.services.orchestrator.action_nodes import ActionNodeMixin` |
| 12 | `from src.services.orchestrator.control_nodes import ControlNodeMixin` |
| 13 | `from src.services.orchestrator.llm_helpers import LLMHelper` |
| 14 | `` |
| 15 | `logger = logging.getLogger(__name__)` |
| 16 | `` |
| 17 | `if TYPE_CHECKING:` |
| 18 | `    from src.services.analysis.response_analyzer import ResponseAnalyzer` |
| 19 | `    from src.services.analysis.code_analyzer import CodeAnalyzer` |
| 20 | `    from src.services.analysis.feedback_generator import FeedbackGenerator` |
| 21 | `    from src.services.logging.interview_logger import InterviewLogger` |
| 22 | `` |
| 23 | `` |
| 24 | `class NodeHandler(ActionNodeMixin, ControlNodeMixin):` |
| 25 | `    """Handler for all interview orchestrator nodes with shared dependencies.` |
| 26 | `` |
| 27 | `    Combines action nodes (greeting, question, etc.) and control nodes` |
| 28 | `    (initialize, decide_next_action, etc.) through multiple inheritance.` |
| 29 | `    """` |
| 30 | `` |
| 31 | `    def __init__(` |
| 32 | `        self,` |
| 33 | `        openai_client: AsyncOpenAI,` |
| 34 | `        response_analyzer: "ResponseAnalyzer",` |
| 35 | `        code_analyzer: "CodeAnalyzer",` |
| 36 | `        feedback_generator: "FeedbackGenerator",` |
| 37 | `        sandbox_service: SandboxService,` |
| 38 | `        interview_logger: Optional["InterviewLogger"] = None,` |
| 39 | `    ):` |
| 40 | `        self.openai_client = openai_client` |
| 41 | `        self.llm_helper = LLMHelper(openai_client)` |
| 42 | `        self.response_analyzer = response_analyzer` |
| 43 | `        self.code_analyzer = code_analyzer` |
| 44 | `        self.feedback_generator = feedback_generator` |
| 45 | `        self.sandbox_service = sandbox_service` |
| 46 | `        self.interview_logger = interview_logger` |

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
