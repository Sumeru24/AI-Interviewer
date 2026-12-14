# File: `src/services/orchestrator/llm_helpers.py`

## 1. File Path

- Repository path: `src/services/orchestrator/llm_helpers.py`
- Source file line count: 154

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `from typing import Optional, Any` |
| 5 | `from openai import AsyncOpenAI` |
| 6 | `import instructor` |
| 8 | `from src.core.config import settings` |
| 9 | `from src.services.orchestrator.constants import (
    DEFAULT_MODEL,
    TEMPERATURE_CREATIVE,
    TEMPERATURE_BALANCED,
    TEMPERATURE_ANALYTICAL,
    TEMPERATURE_QUESTION,
)` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 20 | Class | `LLMHelper` |
| 23 | Function | `__init__` |
| 28 | Function | `instructor_client` |
| 34 | Async function | `call_llm` |
| 72 | Async function | `call_llm_with_instructor` |
| 110 | Async function | `call_llm_creative` |
| 124 | Async function | `call_llm_analytical` |
| 138 | Async function | `call_llm_json` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Helper utilities for LLM calls in orchestrator nodes."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `from typing import Optional, Any` |
| 5 | `from openai import AsyncOpenAI` |
| 6 | `import instructor` |
| 7 | `` |
| 8 | `from src.core.config import settings` |
| 9 | `from src.services.orchestrator.constants import (` |
| 10 | `    DEFAULT_MODEL,` |
| 11 | `    TEMPERATURE_CREATIVE,` |
| 12 | `    TEMPERATURE_BALANCED,` |
| 13 | `    TEMPERATURE_ANALYTICAL,` |
| 14 | `    TEMPERATURE_QUESTION,` |
| 15 | `)` |
| 16 | `` |
| 17 | `logger = logging.getLogger(__name__)` |
| 18 | `` |
| 19 | `` |
| 20 | `class LLMHelper:` |
| 21 | `    """Helper class for standardized LLM calls."""` |
| 22 | `` |
| 23 | `    def __init__(self, openai_client: AsyncOpenAI):` |
| 24 | `        self.client = openai_client` |
| 25 | `        self._instructor_client = None` |
| 26 | `` |
| 27 | `    @property` |
| 28 | `    def instructor_client(self):` |
| 29 | `        """Get or create instructor-patched client."""` |
| 30 | `        if self._instructor_client is None:` |
| 31 | `            self._instructor_client = instructor.patch(self.client)` |
| 32 | `        return self._instructor_client` |
| 33 | `` |
| 34 | `    async def call_llm(` |
| 35 | `        self,` |
| 36 | `        system_prompt: str,` |
| 37 | `        user_prompt: str,` |
| 38 | `        model: str = DEFAULT_MODEL,` |
| 39 | `        temperature: float = TEMPERATURE_BALANCED,` |
| 40 | `        response_format: Optional[dict] = None,` |
| 41 | `    ) -&gt; str:` |
| 42 | `        """` |
| 43 | `        Standard LLM call returning text response.` |
| 44 | `` |
| 45 | `        Args:` |
| 46 | `            system_prompt: System message content` |
| 47 | `            user_prompt: User message content` |
| 48 | `            model: Model name (defaults to the configured Groq model)` |
| 49 | `            temperature: Temperature setting` |
| 50 | `            response_format: Optional response format (e.g., {"type": "json_object"})` |
| 51 | `` |
| 52 | `        Returns:` |
| 53 | `            Response text content` |
| 54 | `        """` |
| 55 | `        try:` |
| 56 | `            if model == DEFAULT_MODEL:` |
| 57 | `                model = settings.GROQ_LLM_MODEL` |
| 58 | `            response = await self.client.chat.completions.create(` |
| 59 | `                model=model,` |
| 60 | `                messages=[` |
| 61 | `                    {"role": "system", "content": system_prompt},` |
| 62 | `                    {"role": "user", "content": user_prompt},` |
| 63 | `                ],` |
| 64 | `                temperature=temperature,` |
| 65 | `                response_format=response_format,` |
| 66 | `            )` |
| 67 | `            return response.choices[0].message.content.strip()` |
| 68 | `        except Exception as e:` |
| 69 | `            logger.error(f"LLM call failed: {e}", exc_info=True)` |
| 70 | `            raise` |
| 71 | `` |
| 72 | `    async def call_llm_with_instructor(` |
| 73 | `        self,` |
| 74 | `        system_prompt: str,` |
| 75 | `        user_prompt: str,` |
| 76 | `        response_model: Any,` |
| 77 | `        model: str = DEFAULT_MODEL,` |
| 78 | `        temperature: float = TEMPERATURE_BALANCED,` |
| 79 | `    ) -&gt; Any:` |
| 80 | `        """` |
| 81 | `        LLM call with structured output using Instructor.` |
| 82 | `` |
| 83 | `        Args:` |
| 84 | `            system_prompt: System message content` |
| 85 | `            user_prompt: User message content` |
| 86 | `            response_model: Pydantic model for structured output` |
| 87 | `            model: Model name (defaults to the configured Groq model)` |
| 88 | `            temperature: Temperature setting` |
| 89 | `` |
| 90 | `        Returns:` |
| 91 | `            Parsed response model instance` |
| 92 | `        """` |
| 93 | `        try:` |
| 94 | `            if model == DEFAULT_MODEL:` |
| 95 | `                model = settings.GROQ_LLM_MODEL` |
| 96 | `            response = await self.instructor_client.chat.completions.create(` |
| 97 | `                model=model,` |
| 98 | `                response_model=response_model,` |
| 99 | `                messages=[` |
| 100 | `                    {"role": "system", "content": system_prompt},` |
| 101 | `                    {"role": "user", "content": user_prompt},` |
| 102 | `                ],` |
| 103 | `                temperature=temperature,` |
| 104 | `            )` |
| 105 | `            return response` |
| 106 | `        except Exception as e:` |
| 107 | `            logger.error(f"Instructor LLM call failed: {e}", exc_info=True)` |
| 108 | `            raise` |
| 109 | `` |
| 110 | `    async def call_llm_creative(` |
| 111 | `        self,` |
| 112 | `        system_prompt: str,` |
| 113 | `        user_prompt: str,` |
| 114 | `        model: str = DEFAULT_MODEL,` |
| 115 | `    ) -&gt; str:` |
| 116 | `        """LLM call with creative temperature (0.8)."""` |
| 117 | `        return await self.call_llm(` |
| 118 | `            system_prompt=system_prompt,` |
| 119 | `            user_prompt=user_prompt,` |
| 120 | `            model=model,` |
| 121 | `            temperature=TEMPERATURE_CREATIVE,` |
| 122 | `        )` |
| 123 | `` |
| 124 | `    async def call_llm_analytical(` |
| 125 | `        self,` |
| 126 | `        system_prompt: str,` |
| 127 | `        user_prompt: str,` |
| 128 | `        model: str = DEFAULT_MODEL,` |
| 129 | `    ) -&gt; str:` |
| 130 | `        """LLM call with analytical temperature (0.3)."""` |
| 131 | `        return await self.call_llm(` |
| 132 | `            system_prompt=system_prompt,` |
| 133 | `            user_prompt=user_prompt,` |
| 134 | `            model=model,` |
| 135 | `            temperature=TEMPERATURE_ANALYTICAL,` |
| 136 | `        )` |
| 137 | `` |
| 138 | `    async def call_llm_json(` |
| 139 | `        self,` |
| 140 | `        system_prompt: str,` |
| 141 | `        user_prompt: str,` |
| 142 | `        model: str = DEFAULT_MODEL,` |
| 143 | `        temperature: float = TEMPERATURE_BALANCED,` |
| 144 | `    ) -&gt; str:` |
| 145 | `        """LLM call with JSON response format."""` |
| 146 | `        return await self.call_llm(` |
| 147 | `            system_prompt=system_prompt,` |
| 148 | `            user_prompt=user_prompt,` |
| 149 | `            model=model,` |
| 150 | `            temperature=temperature,` |
| 151 | `            response_format={"type": "json_object"},` |
| 152 | `        )` |
| 153 | `` |
| 154 | `` |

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
