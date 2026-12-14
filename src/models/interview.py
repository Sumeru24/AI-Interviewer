"""Interview model."""

from datetime import datetime
from sqlalchemy import String, Text, DateTime, ForeignKey, JSON, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from src.core.database import Base


class Interview(Base):
    """Interview model for storing interview sessions."""

    __tablename__ = "interviews"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"), nullable=False, index=True)
    resume_id: Mapped[int | None] = mapped_column(
        ForeignKey("resumes.id"), nullable=True, index=True)

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(
        String(50), default="pending", nullable=False
    )  # pending, in_progress, completed, cancelled

    conversation_history: Mapped[list | None] = mapped_column(
        JSON, nullable=True, default=list
    )
    resume_context: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    job_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    question_style: Mapped[str] = mapped_column(
        String(20), default="mixed", server_default="mixed", nullable=False
    )  # mixed | technical | behavioral
    duration_minutes: Mapped[int] = mapped_column(
        Integer, default=45, server_default="45", nullable=False
    )
    feedback: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # Premium Interview Intelligence Report. The legacy ``feedback`` JSON field
    # remains in place for analytics/backwards compatibility and receives a
    # small score mirror once the full report is ready.
    intelligence_report: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    report_status: Mapped[str] = mapped_column(
        String(32), default="not_generated", server_default="not_generated", nullable=False
    )
    report_started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    report_generated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    report_error: Mapped[str | None] = mapped_column(Text, nullable=True)

    turn_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="interviews")
    resume: Mapped["Resume | None"] = relationship(
        "Resume", back_populates="interviews")

    def __repr__(self) -> str:
        return f"<Interview(id={self.id}, user_id={self.user_id}, status={self.status})>"
