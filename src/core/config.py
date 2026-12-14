"""Application configuration using Pydantic settings."""


from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings."""

    # Application
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "INFO"
    # Comma-separated list or a JSON array. Wildcards are ignored when
    # credentialed CORS is enabled because the browser rejects them.
    CORS_ORIGINS: str = "http://localhost:3001,http://localhost:3000"
    FRONTEND_URL: str = "http://localhost:3001"

    # Database
    DATABASE_URL: str

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    OAUTH_STATE_EXPIRE_MINUTES: int = 10

    # Authentication cookies
    COOKIE_SECURE: bool | None = None
    COOKIE_SAMESITE: str = "lax"
    COOKIE_DOMAIN: str | None = None

    # Google OAuth 2.0 / OpenID Connect
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = (
        "http://localhost:8003/api/v1/auth/google/callback"
    )

    # AI provider
    GROQ_API_KEY: str = ""
    GROQ_BASE_URL: str = "https://api.groq.com/openai/v1"
    GROQ_LLM_MODEL: str = "openai/gpt-oss-20b"
    GROQ_STT_MODEL: str = "whisper-large-v3-turbo"
    GROQ_TTS_MODEL: str = "canopylabs/orpheus-v1-english"
    GROQ_TTS_VOICE: str = "autumn"

    # LiveKit
    LIVEKIT_API_KEY: str = ""
    LIVEKIT_API_SECRET: str = ""
    LIVEKIT_URL: str = ""
    LIVEKIT_WS_URL: str = ""  # WebSocket URL for agent connection (auto-detected from LIVEKIT_URL if not set)
    LIVEKIT_TTS_MODEL: str = "cartesia/sonic-3"
    LIVEKIT_TTS_VOICE: str = "638efaaa-4d0c-442e-b701-3fae16aad012"

    # Voice interview pacing
    # Seconds of silence after a question before the interviewer checks in.
    VOICE_SILENCE_CHECK_SECONDS: float = 12.0
    # Seconds to wait after the check-in before treating silence as "I don't know".
    VOICE_SILENCE_MOVE_ON_SECONDS: float = 12.0
    VOICE_SILENCE_PROMPT_TEXT: str = (
        "Do you know the answer, or not? "
        "If you're not sure, just say so and I'll walk you through it."
    )
    VOICE_SILENCE_ASSUMED_RESPONSE: str = "I don't know the answer."

    # Fallback duration for interviews without a stored per-session limit.
    INTERVIEW_DURATION_MINUTES: int = 45

    # File Uploads
    UPLOAD_DIR: str = "./uploads"
    MAX_UPLOAD_SIZE: int = 10485760  # 10MB

    # Sandbox
    SANDBOX_TIMEOUT_SECONDS: int = 30
    SANDBOX_MEMORY_LIMIT: str = "128m"
    SANDBOX_CPU_LIMIT: str = "0.5"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",  # Ignore extra environment variables
    )

    @field_validator("COOKIE_SECURE", mode="before")
    @classmethod
    def empty_bool_as_none(cls, value):
        """Treat an empty environment variable as unset."""
        if value == "":
            return None
        return value

    @field_validator("COOKIE_DOMAIN", mode="before")
    @classmethod
    def empty_string_as_none(cls, value):
        if value == "":
            return None
        return value

    @field_validator("COOKIE_SAMESITE")
    @classmethod
    def validate_cookie_samesite(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"lax", "strict", "none"}:
            raise ValueError("COOKIE_SAMESITE must be one of: lax, strict, none")
        return normalized

    @field_validator("FRONTEND_URL", "GOOGLE_REDIRECT_URI")
    @classmethod
    def strip_trailing_slash(cls, value: str) -> str:
        return value.rstrip("/")

    @property
    def cookie_secure(self) -> bool:
        """Use secure cookies automatically outside development."""
        if self.COOKIE_SECURE is not None:
            return self.COOKIE_SECURE
        return self.ENVIRONMENT.strip().lower() in {"production", "staging"}

    @property
    def allowed_origins(self) -> list[str]:
        """Return explicit, normalized origins allowed to send credentials."""
        origins: list[str] = []

        raw_values = self.CORS_ORIGINS.strip()
        if raw_values.startswith("["):
            try:
                import json

                parsed = json.loads(raw_values)
                candidates = parsed if isinstance(parsed, list) else []
            except ValueError:
                candidates = []
        else:
            candidates = raw_values.split(",")

        for candidate in [self.FRONTEND_URL, *candidates]:
            if not isinstance(candidate, str):
                continue
            origin = candidate.strip().rstrip("/")
            if not origin or origin == "*":
                continue
            if origin not in origins:
                origins.append(origin)

        return origins

    @property
    def google_oauth_configured(self) -> bool:
        return bool(self.GOOGLE_CLIENT_ID and self.GOOGLE_CLIENT_SECRET)


settings = Settings()
