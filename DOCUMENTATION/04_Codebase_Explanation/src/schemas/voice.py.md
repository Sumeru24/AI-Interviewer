# File: `src/schemas/voice.py`

## 1. File Path

- Repository path: `src/schemas/voice.py`
- Source file line count: 64

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from pydantic import BaseModel, Field` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 6 | Class | `VoiceTokenRequest` |
| 21 | Class | `VoiceTokenResponse` |
| 29 | Class | `TranscribeRequest` |
| 38 | Class | `TranscribeResponse` |
| 45 | Class | `TTSRequest` |
| 57 | Class | `TTSResponse` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Voice-related Pydantic schemas."""` |
| 2 | `` |
| 3 | `from pydantic import BaseModel, Field` |
| 4 | `` |
| 5 | `` |
| 6 | `class VoiceTokenRequest(BaseModel):` |
| 7 | `    """Schema for requesting a LiveKit access token."""` |
| 8 | `` |
| 9 | `    room_name: str = Field(..., description="Name of the LiveKit room")` |
| 10 | `    participant_name: str = Field(...,` |
| 11 | `                                  description="Display name of the participant")` |
| 12 | `    participant_identity: str = Field(` |
| 13 | `        ..., description="Unique identity of the participant (e.g., user_id)"` |
| 14 | `    )` |
| 15 | `    can_publish: bool = Field(` |
| 16 | `        True, description="Whether the participant can publish tracks")` |
| 17 | `    can_subscribe: bool = Field(` |
| 18 | `        True, description="Whether the participant can subscribe to tracks")` |
| 19 | `` |
| 20 | `` |
| 21 | `class VoiceTokenResponse(BaseModel):` |
| 22 | `    """Schema for LiveKit access token response."""` |
| 23 | `` |
| 24 | `    token: str = Field(..., description="JWT access token for LiveKit")` |
| 25 | `    room_name: str = Field(..., description="Name of the room")` |
| 26 | `    url: str = Field(..., description="LiveKit server URL")` |
| 27 | `` |
| 28 | `` |
| 29 | `class TranscribeRequest(BaseModel):` |
| 30 | `    """Schema for audio transcription request."""` |
| 31 | `` |
| 32 | `    interview_id: int = Field(...,` |
| 33 | `                              description="Interview ID to associate transcription with")` |
| 34 | `    language: str \| None = Field(` |
| 35 | `        None, description="Language code (e.g., 'en', 'es')")` |
| 36 | `` |
| 37 | `` |
| 38 | `class TranscribeResponse(BaseModel):` |
| 39 | `    """Schema for transcription response."""` |
| 40 | `` |
| 41 | `    text: str = Field(..., description="Transcribed text")` |
| 42 | `    language: str \| None = Field(None, description="Detected language code")` |
| 43 | `` |
| 44 | `` |
| 45 | `class TTSRequest(BaseModel):` |
| 46 | `    """Schema for text-to-speech request."""` |
| 47 | `` |
| 48 | `    text: str = Field(..., description="Text to convert to speech")` |
| 49 | `    voice: str \| None = Field(` |
| 50 | `        None, description="Groq voice to use (for example, autumn)"` |
| 51 | `    )` |
| 52 | `    model: str \| None = Field(` |
| 53 | `        None, description="Groq TTS model to use"` |
| 54 | `    )` |
| 55 | `` |
| 56 | `` |
| 57 | `class TTSResponse(BaseModel):` |
| 58 | `    """Schema for text-to-speech response."""` |
| 59 | `` |
| 60 | `    audio_base64: str = Field(...,` |
| 61 | `                              description="Base64-encoded audio data (WAV format)")` |
| 62 | `    text: str = Field(..., description="Original text that was converted")` |
| 63 | `    voice: str = Field(..., description="Voice used for synthesis")` |
| 64 | `    model: str = Field(..., description="Model used for synthesis")` |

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
