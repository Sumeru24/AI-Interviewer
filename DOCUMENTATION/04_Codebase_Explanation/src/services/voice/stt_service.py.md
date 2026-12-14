# File: `src/services/voice/stt_service.py`

## 1. File Path

- Repository path: `src/services/voice/stt_service.py`
- Source file line count: 74

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from io import BytesIO` |
| 4 | `from openai import AsyncOpenAI` |
| 6 | `from src.core.ai_client import create_ai_client` |
| 7 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 10 | Class | `STTService` |
| 13 | Function | `__init__` |
| 16 | Function | `_get_client` |
| 22 | Async function | `transcribe_audio` |
| 54 | Async function | `transcribe_audio_file` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Speech-to-Text service using Groq's Whisper API."""` |
| 2 | `` |
| 3 | `from io import BytesIO` |
| 4 | `from openai import AsyncOpenAI` |
| 5 | `` |
| 6 | `from src.core.ai_client import create_ai_client` |
| 7 | `from src.core.config import settings` |
| 8 | `` |
| 9 | `` |
| 10 | `class STTService:` |
| 11 | `    """Service for converting speech to text using Groq Whisper."""` |
| 12 | `` |
| 13 | `    def __init__(self):` |
| 14 | `        self._client = None` |
| 15 | `` |
| 16 | `    def _get_client(self) -&gt; AsyncOpenAI:` |
| 17 | `        """Get or create OpenAI client."""` |
| 18 | `        if self._client is None:` |
| 19 | `            self._client = create_ai_client()` |
| 20 | `        return self._client` |
| 21 | `` |
| 22 | `    async def transcribe_audio(` |
| 23 | `        self,` |
| 24 | `        audio_bytes: bytes,` |
| 25 | `        language: str \| None = None,` |
| 26 | `        prompt: str \| None = None,` |
| 27 | `    ) -&gt; str:` |
| 28 | `        """` |
| 29 | `        Transcribe audio to text using Groq Whisper API.` |
| 30 | `` |
| 31 | `        Args:` |
| 32 | `            audio_bytes: Audio data as bytes (supports mp3, mp4, mpeg, mpga, m4a, wav, webm)` |
| 33 | `            language: Language code (e.g., 'en', 'es') - optional, will auto-detect if not provided` |
| 34 | `            prompt: Optional text prompt to guide the model's style or vocabulary` |
| 35 | `` |
| 36 | `        Returns:` |
| 37 | `            Transcribed text string` |
| 38 | `        """` |
| 39 | `        client = self._get_client()` |
| 40 | `` |
| 41 | `        # Create BytesIO object for the audio file` |
| 42 | `        audio_file = BytesIO(audio_bytes)` |
| 43 | `        audio_file.name = "audio.mp3"` |
| 44 | `` |
| 45 | `        response = await client.audio.transcriptions.create(` |
| 46 | `            model=settings.GROQ_STT_MODEL,` |
| 47 | `            file=audio_file,` |
| 48 | `            language=language,` |
| 49 | `            prompt=prompt,` |
| 50 | `        )` |
| 51 | `` |
| 52 | `        return response.text` |
| 53 | `` |
| 54 | `    async def transcribe_audio_file(` |
| 55 | `        self,` |
| 56 | `        file_path: str,` |
| 57 | `        language: str \| None = None,` |
| 58 | `        prompt: str \| None = None,` |
| 59 | `    ) -&gt; str:` |
| 60 | `        """` |
| 61 | `        Transcribe audio file to text.` |
| 62 | `` |
| 63 | `        Args:` |
| 64 | `            file_path: Path to audio file` |
| 65 | `            language: Language code (optional)` |
| 66 | `            prompt: Optional text prompt` |
| 67 | `` |
| 68 | `        Returns:` |
| 69 | `            Transcribed text string` |
| 70 | `        """` |
| 71 | `        with open(file_path, "rb") as audio_file:` |
| 72 | `            audio_bytes = audio_file.read()` |
| 73 | `` |
| 74 | `        return await self.transcribe_audio(audio_bytes, language, prompt)` |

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
