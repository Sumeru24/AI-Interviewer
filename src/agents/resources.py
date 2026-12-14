"""Resource management for the interview agent.

This module handles bootstrapping and managing agent resources including
database connections, orchestrator LLM, TTS, STT, and VAD components.
"""

import asyncio
import logging
from typing import TYPE_CHECKING

from livekit.agents import JobContext, inference, stt, tts, vad

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession
    from src.agents.orchestrator_llm import OrchestratorLLM
    from livekit.agents import AgentSession

logger = logging.getLogger(__name__)


class AgentResources:
    """Resource container for agent components with proper cleanup."""

    def __init__(self, interview_id: int):
        self.interview_id = interview_id
        self.db: "AsyncSession | None" = None
        self.orchestrator_llm: "OrchestratorLLM | None" = None
        self.tts: tts.TTS | None = None
        self.stt: stt.STT | None = None
        self.vad: vad.VAD | None = None
        self.session: "AgentSession | None" = None
        # Silence handling
        self.awaiting_answer: bool = False
        self.silence_task: asyncio.Task | None = None
        self.silence_in_fallback: bool = False
        self.agent_state: str | None = None

    async def aclose(self):
        """Clean up all resources."""
        # Stop any pending silence timer
        silence_task = self.silence_task
        self.silence_task = None
        if silence_task and not silence_task.done():
            silence_task.cancel()
            await asyncio.gather(silence_task, return_exceptions=True)

        # Close the LiveKit session before the job context tears down the room
        # transport, otherwise its background writer may try to send on a
        # closed transport.
        if self.session:
            try:
                await self.session.aclose()
            except Exception:
                logger.exception("Failed to close LiveKit session")
            finally:
                self.session = None

        # Clean up orchestrator state if it exists
        if self.orchestrator_llm and self.orchestrator_llm.orchestrator:
            try:
                await self.orchestrator_llm.orchestrator.cleanup_interview(self.interview_id)
            except Exception as e:
                logger.error(
                    f"Failed to cleanup orchestrator during resource cleanup: {e}", exc_info=True)

        if self.db:
            await self.db.close()
            self.db = None


# Per-process VAD cache with thread-safe lazy loading
_vad: vad.VAD | None = None
_vad_lock = asyncio.Lock()


async def get_vad() -> vad.VAD | None:
    """Get VAD instance with per-process lazy caching.

    Loads Silero VAD asynchronously in executor to avoid blocking event loop.
    Returns None if loading fails (graceful degradation).

    CRITICAL: Only called after handshake completes.
    """
    global _vad

    # Return cached instance if already loaded
    if _vad is not None:
        return _vad

    # Thread-safe lazy loading: acquire lock before loading
    async with _vad_lock:
        # Double-check pattern: another coroutine may have loaded it while waiting
        if _vad is not None:
            return _vad

        try:
            # Defer import until after LiveKit handshake completes
            from livekit.plugins import silero

            loop = asyncio.get_running_loop()
            # Load in executor to avoid blocking the event loop
            _vad = await loop.run_in_executor(
                None,
                lambda: silero.VAD.load(min_silence_duration=0.8),
            )
            return _vad
        except Exception as e:
            logger.error(f"VAD loading failed: {e}", exc_info=True)
            # Graceful degradation: return None if loading fails
            return None


async def bootstrap_resources(ctx: JobContext, interview_id: int) -> AgentResources:
    """Bootstrap all agent resources after handshake completes.

    This is the SAFE ZONE - handshake is complete, we can do heavy operations.
    All heavy imports happen here, not at module level.
    """
    resources = AgentResources(interview_id)

    try:
        # Defer heavy imports until after LiveKit handshake completes
        from src.core.database import AsyncSessionLocal
        from src.core.config import settings
        from livekit.plugins import groq
        from src.agents.orchestrator_llm import OrchestratorLLM

        # Initialize database session from connection pool
        resources.db = AsyncSessionLocal()

        # Initialize orchestrator LLM with two-phase initialization pattern
        # This avoids blocking the LiveKit handshake with heavy imports
        resources.orchestrator_llm = OrchestratorLLM(interview_id)
        await resources.orchestrator_llm.init(resources.db)

        # Initialize TTS with graceful error handling
        try:
            resources.tts = inference.TTS(
                model=settings.LIVEKIT_TTS_MODEL,
                voice=settings.LIVEKIT_TTS_VOICE,
                language="en",
            )
        except Exception as e:
            logger.exception("TTS creation failed, will retry later")
            resources.tts = None

        # Initialize STT with graceful error handling
        try:
            resources.stt = groq.STT(
                model=settings.GROQ_STT_MODEL,
                language="en",
                prompt=(
                    "Technical interview vocabulary: machine learning, AI, Python, data "
                    "preprocessing, feature engineering, GitHub, Redis, CI/CD, model "
                    "deployment, AUC-ROC, SMOTE, class imbalance, and token limits. "
                    "Transcribe only what the speaker says; do not fill in missing words."
                ),
            )
        except Exception as e:
            logger.exception("STT creation failed, will retry later")
            resources.stt = None

        # Initialize VAD: required for non-streaming STT to function properly
        # Loading occurs during bootstrap (before connection), so initialization delay is acceptable
        # VAD is loaded asynchronously in an executor thread to prevent event loop blocking
        try:
            resources.vad = await get_vad()
            if not resources.vad:
                logger.error(
                    "VAD loading failed - STT may not work properly without VAD")
        except Exception as e:
            logger.exception("VAD loading failed, STT may not work properly")
            resources.vad = None

        return resources

    except Exception as e:
        logger.error(f"Bootstrap failed: {e}", exc_info=True)
        await resources.aclose()
        raise
