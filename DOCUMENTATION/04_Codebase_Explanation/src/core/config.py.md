# File: `src/core/config.py`

## 1. File Path

- Repository path: `src/core/config.py`
- Source file line count: 158

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 4 | `from pydantic import field_validator` |
| 5 | `from pydantic_settings import BaseSettings, SettingsConfigDict` |
| 133 | `import json` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 8 | Class | `Settings` |
| 92 | Function | `empty_bool_as_none` |
| 100 | Function | `empty_string_as_none` |
| 107 | Function | `validate_cookie_samesite` |
| 115 | Function | `strip_trailing_slash` |
| 119 | Function | `cookie_secure` |
| 126 | Function | `allowed_origins` |
| 154 | Function | `google_oauth_configured` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Application configuration using Pydantic settings."""` |
| 2 | `` |
| 3 | `` |
| 4 | `from pydantic import field_validator` |
| 5 | `from pydantic_settings import BaseSettings, SettingsConfigDict` |
| 6 | `` |
| 7 | `` |
| 8 | `class Settings(BaseSettings):` |
| 9 | `    """Application settings."""` |
| 10 | `` |
| 11 | `    # Application` |
| 12 | `    ENVIRONMENT: str = "development"` |
| 13 | `    LOG_LEVEL: str = "INFO"` |
| 14 | `    # Comma-separated list or a JSON array. Wildcards are ignored when` |
| 15 | `    # credentialed CORS is enabled because the browser rejects them.` |
| 16 | `    CORS_ORIGINS: str = "http://localhost:3001,http://localhost:3000"` |
| 17 | `    FRONTEND_URL: str = "http://localhost:3001"` |
| 18 | `` |
| 19 | `    # Database` |
| 20 | `    DATABASE_URL: str` |
| 21 | `` |
| 22 | `    # Redis` |
| 23 | `    REDIS_URL: str = "redis://localhost:6379/0"` |
| 24 | `` |
| 25 | `    # Security` |
| 26 | `    SECRET_KEY: str` |
| 27 | `    ALGORITHM: str = "HS256"` |
| 28 | `    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30` |
| 29 | `    REFRESH_TOKEN_EXPIRE_DAYS: int = 7` |
| 30 | `    OAUTH_STATE_EXPIRE_MINUTES: int = 10` |
| 31 | `` |
| 32 | `    # Authentication cookies` |
| 33 | `    COOKIE_SECURE: bool \| None = None` |
| 34 | `    COOKIE_SAMESITE: str = "lax"` |
| 35 | `    COOKIE_DOMAIN: str \| None = None` |
| 36 | `` |
| 37 | `    # Google OAuth 2.0 / OpenID Connect` |
| 38 | `    GOOGLE_CLIENT_ID: str = ""` |
| 39 | `    GOOGLE_CLIENT_SECRET: str = ""` |
| 40 | `    GOOGLE_REDIRECT_URI: str = (` |
| 41 | `        "http://localhost:8003/api/v1/auth/google/callback"` |
| 42 | `    )` |
| 43 | `` |
| 44 | `    # AI provider` |
| 45 | `    GROQ_API_KEY: str = ""` |
| 46 | `    GROQ_BASE_URL: str = "https://api.groq.com/openai/v1"` |
| 47 | `    GROQ_LLM_MODEL: str = "openai/gpt-oss-20b"` |
| 48 | `    GROQ_STT_MODEL: str = "whisper-large-v3-turbo"` |
| 49 | `    GROQ_TTS_MODEL: str = "canopylabs/orpheus-v1-english"` |
| 50 | `    GROQ_TTS_VOICE: str = "autumn"` |
| 51 | `` |
| 52 | `    # LiveKit` |
| 53 | `    LIVEKIT_API_KEY: str = ""` |
| 54 | `    LIVEKIT_API_SECRET: str = ""` |
| 55 | `    LIVEKIT_URL: str = ""` |
| 56 | `    LIVEKIT_WS_URL: str = ""  # WebSocket URL for agent connection (auto-detected from LIVEKIT_URL if not set)` |
| 57 | `    LIVEKIT_TTS_MODEL: str = "cartesia/sonic-3"` |
| 58 | `    LIVEKIT_TTS_VOICE: str = "638efaaa-4d0c-442e-b701-3fae16aad012"` |
| 59 | `` |
| 60 | `    # Voice interview pacing` |
| 61 | `    # Seconds of silence after a question before the interviewer checks in.` |
| 62 | `    VOICE_SILENCE_CHECK_SECONDS: float = 12.0` |
| 63 | `    # Seconds to wait after the check-in before treating silence as "I don't know".` |
| 64 | `    VOICE_SILENCE_MOVE_ON_SECONDS: float = 12.0` |
| 65 | `    VOICE_SILENCE_PROMPT_TEXT: str = (` |
| 66 | `        "Do you know the answer, or not? "` |
| 67 | `        "If you're not sure, just say so and I'll walk you through it."` |
| 68 | `    )` |
| 69 | `    VOICE_SILENCE_ASSUMED_RESPONSE: str = "I don't know the answer."` |
| 70 | `` |
| 71 | `    # Fallback duration for interviews without a stored per-session limit.` |
| 72 | `    INTERVIEW_DURATION_MINUTES: int = 45` |
| 73 | `` |
| 74 | `    # File Uploads` |
| 75 | `    UPLOAD_DIR: str = "./uploads"` |
| 76 | `    MAX_UPLOAD_SIZE: int = 10485760  # 10MB` |
| 77 | `` |
| 78 | `    # Sandbox` |
| 79 | `    SANDBOX_TIMEOUT_SECONDS: int = 30` |
| 80 | `    SANDBOX_MEMORY_LIMIT: str = "128m"` |
| 81 | `    SANDBOX_CPU_LIMIT: str = "0.5"` |
| 82 | `` |
| 83 | `    model_config = SettingsConfigDict(` |
| 84 | `        env_file=".env",` |
| 85 | `        env_file_encoding="utf-8",` |
| 86 | `        case_sensitive=True,` |
| 87 | `        extra="ignore",  # Ignore extra environment variables` |
| 88 | `    )` |
| 89 | `` |
| 90 | `    @field_validator("COOKIE_SECURE", mode="before")` |
| 91 | `    @classmethod` |
| 92 | `    def empty_bool_as_none(cls, value):` |
| 93 | `        """Treat an empty environment variable as unset."""` |
| 94 | `        if value == "":` |
| 95 | `            return None` |
| 96 | `        return value` |
| 97 | `` |
| 98 | `    @field_validator("COOKIE_DOMAIN", mode="before")` |
| 99 | `    @classmethod` |
| 100 | `    def empty_string_as_none(cls, value):` |
| 101 | `        if value == "":` |
| 102 | `            return None` |
| 103 | `        return value` |
| 104 | `` |
| 105 | `    @field_validator("COOKIE_SAMESITE")` |
| 106 | `    @classmethod` |
| 107 | `    def validate_cookie_samesite(cls, value: str) -&gt; str:` |
| 108 | `        normalized = value.strip().lower()` |
| 109 | `        if normalized not in {"lax", "strict", "none"}:` |
| 110 | `            raise ValueError("COOKIE_SAMESITE must be one of: lax, strict, none")` |
| 111 | `        return normalized` |
| 112 | `` |
| 113 | `    @field_validator("FRONTEND_URL", "GOOGLE_REDIRECT_URI")` |
| 114 | `    @classmethod` |
| 115 | `    def strip_trailing_slash(cls, value: str) -&gt; str:` |
| 116 | `        return value.rstrip("/")` |
| 117 | `` |
| 118 | `    @property` |
| 119 | `    def cookie_secure(self) -&gt; bool:` |
| 120 | `        """Use secure cookies automatically outside development."""` |
| 121 | `        if self.COOKIE_SECURE is not None:` |
| 122 | `            return self.COOKIE_SECURE` |
| 123 | `        return self.ENVIRONMENT.strip().lower() in {"production", "staging"}` |
| 124 | `` |
| 125 | `    @property` |
| 126 | `    def allowed_origins(self) -&gt; list[str]:` |
| 127 | `        """Return explicit, normalized origins allowed to send credentials."""` |
| 128 | `        origins: list[str] = []` |
| 129 | `` |
| 130 | `        raw_values = self.CORS_ORIGINS.strip()` |
| 131 | `        if raw_values.startswith("["):` |
| 132 | `            try:` |
| 133 | `                import json` |
| 134 | `` |
| 135 | `                parsed = json.loads(raw_values)` |
| 136 | `                candidates = parsed if isinstance(parsed, list) else []` |
| 137 | `            except ValueError:` |
| 138 | `                candidates = []` |
| 139 | `        else:` |
| 140 | `            candidates = raw_values.split(",")` |
| 141 | `` |
| 142 | `        for candidate in [self.FRONTEND_URL, *candidates]:` |
| 143 | `            if not isinstance(candidate, str):` |
| 144 | `                continue` |
| 145 | `            origin = candidate.strip().rstrip("/")` |
| 146 | `            if not origin or origin == "*":` |
| 147 | `                continue` |
| 148 | `            if origin not in origins:` |
| 149 | `                origins.append(origin)` |
| 150 | `` |
| 151 | `        return origins` |
| 152 | `` |
| 153 | `    @property` |
| 154 | `    def google_oauth_configured(self) -&gt; bool:` |
| 155 | `        return bool(self.GOOGLE_CLIENT_ID and self.GOOGLE_CLIENT_SECRET)` |
| 156 | `` |
| 157 | `` |
| 158 | `settings = Settings()` |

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
