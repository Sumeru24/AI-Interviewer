# File: `src/services/voice/livekit_service.py`

## 1. File Path

- Repository path: `src/services/voice/livekit_service.py`
- Source file line count: 158

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Optional` |
| 4 | `from livekit import api` |
| 6 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 9 | Class | `LiveKitService` |
| 12 | Function | `__init__` |
| 23 | Function | `create_access_token` |
| 57 | Async function | `create_room` |
| 95 | Async function | `list_rooms` |
| 115 | Async function | `get_room` |
| 141 | Async function | `delete_room` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""LiveKit service for real-time voice communication."""` |
| 2 | `` |
| 3 | `from typing import Optional` |
| 4 | `from livekit import api` |
| 5 | `` |
| 6 | `from src.core.config import settings` |
| 7 | `` |
| 8 | `` |
| 9 | `class LiveKitService:` |
| 10 | `    """Service for LiveKit room and token management."""` |
| 11 | `` |
| 12 | `    def __init__(self):` |
| 13 | `        """Initialize LiveKit service with API credentials."""` |
| 14 | `        if not settings.LIVEKIT_API_KEY or not settings.LIVEKIT_API_SECRET:` |
| 15 | `            raise ValueError(` |
| 16 | `                "LiveKit API key and secret must be set in environment variables"` |
| 17 | `            )` |
| 18 | `` |
| 19 | `        self.api_key = settings.LIVEKIT_API_KEY` |
| 20 | `        self.api_secret = settings.LIVEKIT_API_SECRET` |
| 21 | `        self.url = settings.LIVEKIT_URL or "wss://interviewai-livekit.livekit.cloud"` |
| 22 | `` |
| 23 | `    def create_access_token(` |
| 24 | `        self,` |
| 25 | `        room_name: str,` |
| 26 | `        participant_name: str,` |
| 27 | `        participant_identity: str,` |
| 28 | `        can_publish: bool = True,` |
| 29 | `        can_subscribe: bool = True,` |
| 30 | `    ) -&gt; str:` |
| 31 | `        """` |
| 32 | `        Create a LiveKit access token for a participant.` |
| 33 | `` |
| 34 | `        Args:` |
| 35 | `            room_name: Name of the room` |
| 36 | `            participant_name: Display name of the participant` |
| 37 | `            participant_identity: Unique identity of the participant (e.g., user_id)` |
| 38 | `            can_publish: Whether the participant can publish tracks` |
| 39 | `            can_subscribe: Whether the participant can subscribe to tracks` |
| 40 | `` |
| 41 | `        Returns:` |
| 42 | `            JWT token string` |
| 43 | `        """` |
| 44 | `        token = api.AccessToken(self.api_key, self.api_secret) \` |
| 45 | `            .with_identity(participant_identity) \` |
| 46 | `            .with_name(participant_name) \` |
| 47 | `            .with_grants(api.VideoGrants(` |
| 48 | `                room_join=True,` |
| 49 | `                room=room_name,` |
| 50 | `                can_publish=can_publish,` |
| 51 | `                can_subscribe=can_subscribe,` |
| 52 | `            )) \` |
| 53 | `            .to_jwt()` |
| 54 | `` |
| 55 | `        return token` |
| 56 | `` |
| 57 | `    async def create_room(` |
| 58 | `        self,` |
| 59 | `        room_name: str,` |
| 60 | `        empty_timeout: int = 300,` |
| 61 | `        max_participants: int = 2,` |
| 62 | `        enable_transcription: bool = True,` |
| 63 | `    ) -&gt; dict:` |
| 64 | `        """` |
| 65 | `        Create a LiveKit room.` |
| 66 | `` |
| 67 | `        Args:` |
| 68 | `            room_name: Name of the room to create` |
| 69 | `            empty_timeout: Timeout in seconds before room is deleted when empty` |
| 70 | `            max_participants: Maximum number of participants allowed` |
| 71 | `            enable_transcription: Enable transcription for the room` |
| 72 | `` |
| 73 | `        Returns:` |
| 74 | `            Room information dictionary` |
| 75 | `        """` |
| 76 | `        livekit_api = api.LiveKitAPI(self.url, self.api_key, self.api_secret)` |
| 77 | `` |
| 78 | `        # Create room request - transcription is typically enabled at server level` |
| 79 | `        # but we can enable it here if the API supports it` |
| 80 | `        room_request = api.CreateRoomRequest(` |
| 81 | `            name=room_name,` |
| 82 | `            empty_timeout=empty_timeout,` |
| 83 | `            max_participants=max_participants,` |
| 84 | `        )` |
| 85 | `        ` |
| 86 | `        room = await livekit_api.room.create_room(room_request)` |
| 87 | `` |
| 88 | `        return {` |
| 89 | `            "room_name": room.name,` |
| 90 | `            "room_sid": room.sid,` |
| 91 | `            "empty_timeout": room.empty_timeout,` |
| 92 | `            "max_participants": room.max_participants,` |
| 93 | `        }` |
| 94 | `` |
| 95 | `    async def list_rooms(self) -&gt; list[dict]:` |
| 96 | `        """` |
| 97 | `        List all active rooms.` |
| 98 | `` |
| 99 | `        Returns:` |
| 100 | `            List of room information dictionaries` |
| 101 | `        """` |
| 102 | `        livekit_api = api.LiveKitAPI(self.url, self.api_key, self.api_secret)` |
| 103 | `        rooms_response = await livekit_api.room.list_rooms(api.ListRoomsRequest())` |
| 104 | `` |
| 105 | `        return [` |
| 106 | `            {` |
| 107 | `                "room_name": room.name,` |
| 108 | `                "room_sid": room.sid,` |
| 109 | `                "num_participants": room.num_participants,` |
| 110 | `                "creation_time": str(room.creation_time) if hasattr(room, 'creation_time') else None,` |
| 111 | `            }` |
| 112 | `            for room in rooms_response.rooms` |
| 113 | `        ]` |
| 114 | `` |
| 115 | `    async def get_room(self, room_name: str) -&gt; Optional[dict]:` |
| 116 | `        """` |
| 117 | `        Get information about a specific room.` |
| 118 | `` |
| 119 | `        Args:` |
| 120 | `            room_name: Name of the room` |
| 121 | `` |
| 122 | `        Returns:` |
| 123 | `            Room information dictionary or None if room doesn't exist` |
| 124 | `        """` |
| 125 | `        livekit_api = api.LiveKitAPI(self.url, self.api_key, self.api_secret)` |
| 126 | `        rooms_response = await livekit_api.room.list_rooms(` |
| 127 | `            api.ListRoomsRequest(names=[room_name])` |
| 128 | `        )` |
| 129 | `` |
| 130 | `        if rooms_response.rooms:` |
| 131 | `            r = rooms_response.rooms[0]` |
| 132 | `            return {` |
| 133 | `                "room_name": r.name,` |
| 134 | `                "room_sid": r.sid,` |
| 135 | `                "num_participants": r.num_participants,` |
| 136 | `                "creation_time": str(r.creation_time) if hasattr(r, 'creation_time') else None,` |
| 137 | `            }` |
| 138 | `` |
| 139 | `        return None` |
| 140 | `` |
| 141 | `    async def delete_room(self, room_name: str) -&gt; bool:` |
| 142 | `        """` |
| 143 | `        Delete a LiveKit room.` |
| 144 | `` |
| 145 | `        Args:` |
| 146 | `            room_name: Name of the room to delete` |
| 147 | `` |
| 148 | `        Returns:` |
| 149 | `            True if room was deleted successfully, False otherwise` |
| 150 | `        """` |
| 151 | `        try:` |
| 152 | `            livekit_api = api.LiveKitAPI(self.url, self.api_key, self.api_secret)` |
| 153 | `            await livekit_api.room.delete_room(api.DeleteRoomRequest(room=room_name))` |
| 154 | `            return True` |
| 155 | `        except Exception as e:` |
| 156 | `            # Room might not exist, which is fine` |
| 157 | `            print(f"Error deleting room {room_name}: {e}")` |
| 158 | `            return False` |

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
