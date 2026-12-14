from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from src.api.v1.endpoints import interviews as interview_endpoints
from src.schemas.interview import InterviewCreate


@pytest.mark.parametrize("duration_minutes", [10, 20, 45])
def test_interview_create_accepts_supported_durations(duration_minutes: int) -> None:
    interview = InterviewCreate(
        title="Software Engineer",
        duration_minutes=duration_minutes,
    )

    assert interview.duration_minutes == duration_minutes


def test_interview_create_defaults_to_45_minutes() -> None:
    interview = InterviewCreate(title="Software Engineer")

    assert interview.duration_minutes == 45


def test_interview_create_rejects_unsupported_duration() -> None:
    with pytest.raises(ValidationError):
        InterviewCreate(title="Software Engineer", duration_minutes=15)


@pytest.mark.parametrize(
    ("duration_minutes", "elapsed_minutes", "expired"),
    [(10, 11, True), (20, 11, False), (45, 46, True)],
)
def test_time_limit_uses_interview_duration(
    monkeypatch: pytest.MonkeyPatch,
    duration_minutes: int,
    elapsed_minutes: int,
    expired: bool,
) -> None:
    now = datetime(2026, 12, 13, tzinfo=timezone.utc)
    monkeypatch.setattr(interview_endpoints, "_utcnow", lambda: now)
    interview = SimpleNamespace(
        status="in_progress",
        started_at=now - timedelta(minutes=elapsed_minutes),
        duration_minutes=duration_minutes,
    )

    if expired:
        with pytest.raises(HTTPException) as error:
            interview_endpoints._ensure_interview_within_time_limit(interview)
        assert error.value.status_code == 410
    else:
        interview_endpoints._ensure_interview_within_time_limit(interview)
