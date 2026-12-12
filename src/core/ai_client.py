"""Groq client factory using its OpenAI-compatible API."""

from openai import AsyncOpenAI

from src.core.config import settings


def create_ai_client() -> AsyncOpenAI:
    """Create a Groq-backed OpenAI client, failing clearly when no key is configured."""
    if not settings.GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is required. Add it to the project .env file.")

    return AsyncOpenAI(
        api_key=settings.GROQ_API_KEY,
        base_url=settings.GROQ_BASE_URL,
    )
