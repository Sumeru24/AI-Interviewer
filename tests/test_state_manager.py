from datetime import datetime, timezone, tzinfo
from types import SimpleNamespace

import pytest

from src.services.data import state_manager


def test_started_interview_state_handles_timestamped_messages(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    now = datetime(2026, 12, 13, 12, 0, tzinfo=timezone.utc)

    class FixedDateTime(datetime):
        @classmethod
        def now(cls, tz: tzinfo | None = None) -> "FixedDateTime":
            return cls(2026, 12, 13, 12, 0, tzinfo=timezone.utc)

    monkeypatch.setattr(state_manager, "datetime", FixedDateTime)
    interview = SimpleNamespace(
        id=12,
        user_id=1,
        resume_id=None,
        resume_context={},
        job_description=None,
        conversation_history=[
            {
                "role": "user",
                "content": "Ready",
                "timestamp": now.isoformat(),
            }
        ],
        turn_count=0,
        duration_minutes=45,
        started_at=now,
        created_at=now,
        question_style="mixed",
        feedback=None,
    )

    state = state_manager.interview_to_state(interview)

    assert state["remaining_minutes"] == 45
    assert len(state["conversation_history"]) == 1
