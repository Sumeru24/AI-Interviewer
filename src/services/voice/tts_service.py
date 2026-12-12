"""Text-to-Speech service using Groq TTS API."""

from io import BytesIO
from openai import AsyncOpenAI

from src.core.ai_client import create_ai_client
from src.core.config import settings


class TTSService:
    """Service for converting text to speech using Groq TTS."""

    def __init__(self):
        self._client = None

    def _get_client(self) -> AsyncOpenAI:
        """Get or create OpenAI client."""
        if self._client is None:
            self._client = create_ai_client()
        return self._client

    async def text_to_speech(
        self,
        text: str,
        voice: str | None = None,
        model: str | None = None,
    ) -> bytes:
        """
        Convert text to speech audio.

        Args:
            text: Text to convert to speech
            voice: Groq TTS voice. Defaults to config.
            model: Groq TTS model. Defaults to config.

        Returns:
            Audio data as bytes (WAV format)
        """
        client = self._get_client()

        response = await client.audio.speech.create(
            model=model or settings.GROQ_TTS_MODEL,
            voice=voice or settings.GROQ_TTS_VOICE,
            input=text,
            response_format="wav",
        )

        return response.content

    async def text_to_speech_stream(
        self,
        text: str,
        voice: str | None = None,
        model: str | None = None,
    ) -> BytesIO:
        """
        Convert text to speech audio stream.

        Args:
            text: Text to convert to speech
            voice: Groq TTS voice. Defaults to config.
            model: Groq TTS model. Defaults to config.

        Returns:
            Audio stream as BytesIO (WAV format)
        """
        audio_bytes = await self.text_to_speech(text, voice, model)
        return BytesIO(audio_bytes)

