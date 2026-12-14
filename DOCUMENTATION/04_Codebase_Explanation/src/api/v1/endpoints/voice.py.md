# File: `src/api/v1/endpoints/voice.py`

## 1. File Path

- Repository path: `src/api/v1/endpoints/voice.py`
- Source file line count: 306

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File` |
| 4 | `from fastapi.responses import Response` |
| 5 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 6 | `from sqlalchemy import select` |
| 7 | `import base64` |
| 9 | `from src.core.database import get_db` |
| 10 | `from src.core.config import settings` |
| 11 | `from src.models.user import User` |
| 12 | `from src.models.interview import Interview` |
| 13 | `from src.api.v1.dependencies import get_current_user` |
| 14 | `from src.schemas.voice import (
    VoiceTokenRequest,
    VoiceTokenResponse,
    TranscribeRequest,
    TranscribeResponse,
    TTSRequest,
    TTSResponse,
)` |
| 22 | `from src.services.voice.livekit_service import LiveKitService` |
| 23 | `from src.services.voice.stt_service import STTService` |
| 24 | `from src.services.voice.tts_service import TTSService` |
| 84 | `import logging` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 30 | Async function | `get_voice_token` |
| 115 | Async function | `transcribe_audio` |
| 166 | Async function | `create_room` |
| 196 | Async function | `list_rooms` |
| 217 | Async function | `get_room` |
| 246 | Async function | `text_to_speech` |
| 280 | Async function | `text_to_speech_stream` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Voice endpoints for LiveKit integration."""` |
| 2 | `` |
| 3 | `from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File` |
| 4 | `from fastapi.responses import Response` |
| 5 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 6 | `from sqlalchemy import select` |
| 7 | `import base64` |
| 8 | `` |
| 9 | `from src.core.database import get_db` |
| 10 | `from src.core.config import settings` |
| 11 | `from src.models.user import User` |
| 12 | `from src.models.interview import Interview` |
| 13 | `from src.api.v1.dependencies import get_current_user` |
| 14 | `from src.schemas.voice import (` |
| 15 | `    VoiceTokenRequest,` |
| 16 | `    VoiceTokenResponse,` |
| 17 | `    TranscribeRequest,` |
| 18 | `    TranscribeResponse,` |
| 19 | `    TTSRequest,` |
| 20 | `    TTSResponse,` |
| 21 | `)` |
| 22 | `from src.services.voice.livekit_service import LiveKitService` |
| 23 | `from src.services.voice.stt_service import STTService` |
| 24 | `from src.services.voice.tts_service import TTSService` |
| 25 | `` |
| 26 | `router = APIRouter()` |
| 27 | `` |
| 28 | `` |
| 29 | `@router.post("/token", response_model=VoiceTokenResponse)` |
| 30 | `async def get_voice_token(` |
| 31 | `    request: VoiceTokenRequest,` |
| 32 | `    user: User = Depends(get_current_user),` |
| 33 | `    db: AsyncSession = Depends(get_db),` |
| 34 | `):` |
| 35 | `    """Generate a LiveKit access token for a participant.` |
| 36 | `    ` |
| 37 | `    Also ensures the LiveKit room exists and the interview is in the correct state.` |
| 38 | `    """` |
| 39 | `    try:` |
| 40 | `        livekit_service = LiveKitService()` |
| 41 | `        ` |
| 42 | `        # Extract interview ID from room name (format: "interview-{id}")` |
| 43 | `        try:` |
| 44 | `            interview_id = int(request.room_name.replace("interview-", ""))` |
| 45 | `        except ValueError:` |
| 46 | `            raise HTTPException(` |
| 47 | `                status_code=status.HTTP_400_BAD_REQUEST,` |
| 48 | `                detail=f"Invalid room name format: {request.room_name}. Expected format: 'interview-{{id}}'"` |
| 49 | `            )` |
| 50 | `        ` |
| 51 | `        # Verify interview exists and is accessible by user` |
| 52 | `        result = await db.execute(` |
| 53 | `            select(Interview).where(` |
| 54 | `                Interview.id == interview_id,` |
| 55 | `                Interview.user_id == user.id` |
| 56 | `            )` |
| 57 | `        )` |
| 58 | `        interview = result.scalar_one_or_none()` |
| 59 | `        ` |
| 60 | `        if not interview:` |
| 61 | `            raise HTTPException(` |
| 62 | `                status_code=status.HTTP_404_NOT_FOUND,` |
| 63 | `                detail=f"Interview {interview_id} not found"` |
| 64 | `            )` |
| 65 | `        ` |
| 66 | `        # Ensure interview is in_progress (should be started before getting token)` |
| 67 | `        if interview.status != "in_progress":` |
| 68 | `            raise HTTPException(` |
| 69 | `                status_code=status.HTTP_400_BAD_REQUEST,` |
| 70 | `                detail=f"Interview must be started before connecting. Current status: {interview.status}"` |
| 71 | `            )` |
| 72 | `        ` |
| 73 | `        # Create or ensure room exists in LiveKit` |
| 74 | `        # This ensures the room exists before the agent tries to join` |
| 75 | `        try:` |
| 76 | `            await livekit_service.create_room(` |
| 77 | `                room_name=request.room_name,` |
| 78 | `                empty_timeout=300,` |
| 79 | `                max_participants=2,` |
| 80 | `            )` |
| 81 | `        except Exception as e:` |
| 82 | `            # Room might already exist, which is fine` |
| 83 | `            # Log but don't fail - LiveKit will handle existing rooms` |
| 84 | `            import logging` |
| 85 | `            logger = logging.getLogger(__name__)` |
| 86 | `            logger.info(f"Room {request.room_name} may already exist: {e}")` |
| 87 | `` |
| 88 | `        token = livekit_service.create_access_token(` |
| 89 | `            room_name=request.room_name,` |
| 90 | `            participant_name=request.participant_name,` |
| 91 | `            participant_identity=request.participant_identity or str(user.id),` |
| 92 | `            can_publish=request.can_publish,` |
| 93 | `            can_subscribe=request.can_subscribe,` |
| 94 | `        )` |
| 95 | `` |
| 96 | `        return VoiceTokenResponse(` |
| 97 | `            token=token,` |
| 98 | `            room_name=request.room_name,` |
| 99 | `            url=livekit_service.url,` |
| 100 | `        )` |
| 101 | `` |
| 102 | `    except ValueError as e:` |
| 103 | `        raise HTTPException(` |
| 104 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 105 | `            detail=f"LiveKit configuration error: {str(e)}",` |
| 106 | `        )` |
| 107 | `    except Exception as e:` |
| 108 | `        raise HTTPException(` |
| 109 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 110 | `            detail="Failed to generate access token",` |
| 111 | `        )` |
| 112 | `` |
| 113 | `` |
| 114 | `@router.post("/transcribe", response_model=TranscribeResponse)` |
| 115 | `async def transcribe_audio(` |
| 116 | `    interview_id: int,` |
| 117 | `    file: UploadFile = File(...),` |
| 118 | `    user: User = Depends(get_current_user),` |
| 119 | `    db: AsyncSession = Depends(get_db),` |
| 120 | `):` |
| 121 | `    """` |
| 122 | `    Transcribe audio file to text and associate with interview.` |
| 123 | `` |
| 124 | `    Supports: mp3, mp4, mpeg, mpga, m4a, wav, webm` |
| 125 | `    """` |
| 126 | `    result = await db.execute(` |
| 127 | `        select(Interview).where(` |
| 128 | `            Interview.id == interview_id, Interview.user_id == user.id` |
| 129 | `        )` |
| 130 | `    )` |
| 131 | `    interview = result.scalar_one_or_none()` |
| 132 | `` |
| 133 | `    if not interview:` |
| 134 | `        raise HTTPException(` |
| 135 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 136 | `            detail="Interview not found",` |
| 137 | `        )` |
| 138 | `` |
| 139 | `    if file.content_type and not file.content_type.startswith("audio/"):` |
| 140 | `        raise HTTPException(` |
| 141 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 142 | `            detail="File must be an audio file",` |
| 143 | `        )` |
| 144 | `` |
| 145 | `    try:` |
| 146 | `        audio_bytes = await file.read()` |
| 147 | `        if len(audio_bytes) == 0:` |
| 148 | `            raise HTTPException(` |
| 149 | `                status_code=status.HTTP_400_BAD_REQUEST,` |
| 150 | `                detail="Audio file is empty",` |
| 151 | `            )` |
| 152 | `` |
| 153 | `        stt_service = STTService()` |
| 154 | `        text = await stt_service.transcribe_audio(audio_bytes)` |
| 155 | `` |
| 156 | `        return TranscribeResponse(text=text, language=None)` |
| 157 | `` |
| 158 | `    except Exception as e:` |
| 159 | `        raise HTTPException(` |
| 160 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 161 | `            detail=f"Failed to transcribe audio: {str(e)}",` |
| 162 | `        )` |
| 163 | `` |
| 164 | `` |
| 165 | `@router.post("/room/create")` |
| 166 | `async def create_room(` |
| 167 | `    room_name: str,` |
| 168 | `    empty_timeout: int = 300,` |
| 169 | `    max_participants: int = 2,` |
| 170 | `    user: User = Depends(get_current_user),` |
| 171 | `):` |
| 172 | `    """Create a LiveKit room."""` |
| 173 | `    try:` |
| 174 | `        livekit_service = LiveKitService()` |
| 175 | `        room = await livekit_service.create_room(` |
| 176 | `            room_name=room_name,` |
| 177 | `            empty_timeout=empty_timeout,` |
| 178 | `            max_participants=max_participants,` |
| 179 | `        )` |
| 180 | `` |
| 181 | `        return room` |
| 182 | `` |
| 183 | `    except ValueError as e:` |
| 184 | `        raise HTTPException(` |
| 185 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 186 | `            detail=f"LiveKit configuration error: {str(e)}",` |
| 187 | `        )` |
| 188 | `    except Exception as e:` |
| 189 | `        raise HTTPException(` |
| 190 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 191 | `            detail="Failed to create room",` |
| 192 | `        )` |
| 193 | `` |
| 194 | `` |
| 195 | `@router.get("/room/list")` |
| 196 | `async def list_rooms(` |
| 197 | `    user: User = Depends(get_current_user),` |
| 198 | `):` |
| 199 | `    """List all active LiveKit rooms."""` |
| 200 | `    try:` |
| 201 | `        livekit_service = LiveKitService()` |
| 202 | `        rooms = await livekit_service.list_rooms()` |
| 203 | `        return {"rooms": rooms}` |
| 204 | `    except ValueError as e:` |
| 205 | `        raise HTTPException(` |
| 206 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 207 | `            detail=f"LiveKit configuration error: {str(e)}",` |
| 208 | `        )` |
| 209 | `    except Exception as e:` |
| 210 | `        raise HTTPException(` |
| 211 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 212 | `            detail="Failed to list rooms",` |
| 213 | `        )` |
| 214 | `` |
| 215 | `` |
| 216 | `@router.get("/room/{room_name}")` |
| 217 | `async def get_room(` |
| 218 | `    room_name: str,` |
| 219 | `    user: User = Depends(get_current_user),` |
| 220 | `):` |
| 221 | `    """Get information about a specific LiveKit room."""` |
| 222 | `    try:` |
| 223 | `        livekit_service = LiveKitService()` |
| 224 | `        room = await livekit_service.get_room(room_name)` |
| 225 | `        if room is None:` |
| 226 | `            raise HTTPException(` |
| 227 | `                status_code=status.HTTP_404_NOT_FOUND,` |
| 228 | `                detail="Room not found",` |
| 229 | `            )` |
| 230 | `        return room` |
| 231 | `    except HTTPException:` |
| 232 | `        raise` |
| 233 | `    except ValueError as e:` |
| 234 | `        raise HTTPException(` |
| 235 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 236 | `            detail=f"LiveKit configuration error: {str(e)}",` |
| 237 | `        )` |
| 238 | `    except Exception as e:` |
| 239 | `        raise HTTPException(` |
| 240 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 241 | `            detail="Failed to get room",` |
| 242 | `        )` |
| 243 | `` |
| 244 | `` |
| 245 | `@router.post("/tts", response_model=TTSResponse)` |
| 246 | `async def text_to_speech(` |
| 247 | `    request: TTSRequest,` |
| 248 | `    user: User = Depends(get_current_user),` |
| 249 | `):` |
| 250 | `    """` |
| 251 | `    Convert text to speech audio.` |
| 252 | `` |
| 253 | `    Returns base64-encoded WAV audio data.` |
| 254 | `    """` |
| 255 | `    try:` |
| 256 | `        tts_service = TTSService()` |
| 257 | `        audio_bytes = await tts_service.text_to_speech(` |
| 258 | `            text=request.text,` |
| 259 | `            voice=request.voice,` |
| 260 | `            model=request.model,` |
| 261 | `        )` |
| 262 | `` |
| 263 | `        # Encode audio as base64` |
| 264 | `        audio_base64 = base64.b64encode(audio_bytes).decode("utf-8")` |
| 265 | `` |
| 266 | `        return TTSResponse(` |
| 267 | `            audio_base64=audio_base64,` |
| 268 | `            text=request.text,` |
| 269 | `            voice=request.voice or settings.GROQ_TTS_VOICE,` |
| 270 | `            model=request.model or settings.GROQ_TTS_MODEL,` |
| 271 | `        )` |
| 272 | `    except Exception as e:` |
| 273 | `        raise HTTPException(` |
| 274 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 275 | `            detail=f"Failed to generate speech: {str(e)}",` |
| 276 | `        )` |
| 277 | `` |
| 278 | `` |
| 279 | `@router.post("/tts/stream")` |
| 280 | `async def text_to_speech_stream(` |
| 281 | `    request: TTSRequest,` |
| 282 | `    user: User = Depends(get_current_user),` |
| 283 | `):` |
| 284 | `    """` |
| 285 | `    Convert text to speech audio stream.` |
| 286 | `` |
| 287 | `    Returns WAV audio stream directly.` |
| 288 | `    """` |
| 289 | `    try:` |
| 290 | `        tts_service = TTSService()` |
| 291 | `        audio_bytes = await tts_service.text_to_speech(` |
| 292 | `            text=request.text,` |
| 293 | `            voice=request.voice,` |
| 294 | `            model=request.model,` |
| 295 | `        )` |
| 296 | `` |
| 297 | `        return Response(` |
| 298 | `            content=audio_bytes,` |
| 299 | `            media_type="audio/wav",` |
| 300 | `            headers={"Content-Disposition": "attachment; filename=speech.wav"},` |
| 301 | `        )` |
| 302 | `    except Exception as e:` |
| 303 | `        raise HTTPException(` |
| 304 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 305 | `            detail=f"Failed to generate speech: {str(e)}",` |
| 306 | `        )` |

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
