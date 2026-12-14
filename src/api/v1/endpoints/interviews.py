"""Interview management endpoints."""

import logging
from datetime import datetime, timedelta, timezone
from typing import Annotated
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from src.core.database import AsyncSessionLocal, get_db
from src.models.user import User
from src.models.resume import Resume
from src.models.interview import Interview
from src.schemas.interview import (
    InterviewCreate,
    InterviewResponse,
    InterviewStart,
    InterviewRespond,
    InterviewComplete,
    InterviewSubmitCode,
)
from src.schemas.report import InterviewIntelligenceReport, InterviewReportEnvelope
from src.services.orchestrator.langgraph_orchestrator import LangGraphInterviewOrchestrator
from src.services.data.state_manager import interview_to_state, state_to_interview
from src.services.analysis.feedback_generator import FeedbackGenerator
from src.services.analysis.intelligence_report import (
    IntelligenceReportService,
    build_legacy_feedback_mirror,
)
from src.services.analytics.analytics_service import InterviewAnalytics
from src.services.voice.livekit_service import LiveKitService
from src.api.v1.dependencies import get_current_user
from src.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

REPORT_STALE_AFTER = timedelta(minutes=10)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _report_stale(interview: Interview) -> bool:
    if interview.report_status != "generating":
        return False
    started = interview.report_started_at
    if not started:
        return True
    if started.tzinfo is None:
        started = started.replace(tzinfo=timezone.utc)
    return _utcnow() - started > REPORT_STALE_AFTER


def _recover_stale_report(interview: Interview) -> bool:
    """Mark a stalled background generation as failed so it can be retried."""
    if not _report_stale(interview):
        return False
    interview.report_status = "failed"
    interview.report_started_at = None
    interview.report_error = (
        "Report generation did not finish in time. Please try again."
    )
    logger.warning(
        "Recovered stale intelligence report generation for interview %s",
        interview.id,
    )
    return True


def _report_envelope(interview: Interview) -> InterviewReportEnvelope:
    status_value = interview.report_status or "not_generated"
    generated_at = interview.report_generated_at

    if status_value == "ready" and interview.intelligence_report:
        try:
            report = InterviewIntelligenceReport.model_validate(
                interview.intelligence_report
            )
            return InterviewReportEnvelope(
                status="ready",
                report=report,
                generated_at=generated_at,
            )
        except Exception as error:
            logger.error(
                "Stored intelligence report for interview %s could not be parsed: %s",
                interview.id,
                error,
            )
            return InterviewReportEnvelope(
                status="failed",
                generated_at=generated_at,
                error=(
                    "The stored report could not be read. Regenerate it to "
                    "rebuild the report from the interview evidence."
                ),
            )

    if status_value == "generating":
        return InterviewReportEnvelope(
            status="generating",
            generated_at=generated_at,
            message=(
                "The report is being built from your interview evidence. "
                "It will be saved automatically when it is ready."
            ),
        )

    if status_value == "insufficient_data":
        details = (
            interview.intelligence_report
            if isinstance(interview.intelligence_report, dict)
            else {}
        )
        return InterviewReportEnvelope(
            status="insufficient_data",
            generated_at=generated_at,
            message=details.get("reason") or interview.report_error or (
                "There was not enough interview evidence to generate a report."
            ),
            details=details or None,
        )

    if status_value == "failed":
        return InterviewReportEnvelope(
            status="failed",
            generated_at=generated_at,
            error=interview.report_error or (
                "Report generation failed. Please try again."
            ),
        )

    return InterviewReportEnvelope(
        status="not_generated",
        generated_at=generated_at,
        message="No intelligence report has been generated for this interview yet.",
    )


async def _generate_report_background(interview_id: int) -> None:
    """Generate and persist a report using its own database session."""
    async with AsyncSessionLocal() as session:
        try:
            result = await session.execute(
                select(Interview).where(Interview.id == interview_id)
            )
            interview = result.scalar_one_or_none()
            if not interview:
                logger.error(
                    "Cannot generate report for missing interview %s", interview_id
                )
                return
            if interview.report_status != "generating":
                logger.info(
                    "Skipping report generation for interview %s (status=%s)",
                    interview_id,
                    interview.report_status,
                )
                return

            user_result = await session.execute(
                select(User).where(User.id == interview.user_id)
            )
            user = user_result.scalar_one_or_none()

            service = IntelligenceReportService()
            outcome = await service.generate(
                interview,
                candidate_name=user.full_name if user else None,
            )

            if outcome.report is None:
                interview.intelligence_report = outcome.details
                interview.report_status = "insufficient_data"
                interview.report_started_at = None
                interview.report_generated_at = _utcnow()
                interview.report_error = outcome.insufficient_reason
            else:
                report = outcome.report
                interview.intelligence_report = report.model_dump(mode="json")
                interview.feedback = build_legacy_feedback_mirror(report)
                interview.report_status = "ready"
                interview.report_started_at = None
                interview.report_generated_at = _utcnow()
                interview.report_error = None

            await session.commit()
            logger.info(
                "Intelligence report for interview %s completed with status %s",
                interview_id,
                interview.report_status,
            )
        except Exception as error:
            logger.error(
                "Intelligence report generation failed for interview %s: %s",
                interview_id,
                error,
                exc_info=True,
            )
            await session.rollback()
            try:
                async with AsyncSessionLocal() as fail_session:
                    fail_result = await fail_session.execute(
                        select(Interview).where(Interview.id == interview_id)
                    )
                    failed_interview = fail_result.scalar_one_or_none()
                    if failed_interview:
                        failed_interview.report_status = "failed"
                        failed_interview.report_started_at = None
                        failed_interview.report_error = (
                            "Report generation failed while analysing the "
                            "interview. Please try again."
                        )
                        await fail_session.commit()
            except Exception:
                logger.exception(
                    "Could not record report failure for interview %s",
                    interview_id,
                )



def _ensure_interview_within_time_limit(interview: Interview) -> None:
    if interview.status != "in_progress" or not interview.started_at:
        return

    started_at = interview.started_at
    if started_at.tzinfo is None:
        started_at = started_at.replace(tzinfo=timezone.utc)
    duration_minutes = (
        getattr(interview, "duration_minutes", None)
        or settings.INTERVIEW_DURATION_MINUTES
    )
    elapsed = _utcnow() - started_at
    if elapsed.total_seconds() >= duration_minutes * 60:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail=f"Interview time limit of {duration_minutes} minutes has ended",
        )


@router.post("", response_model=InterviewResponse, status_code=status.HTTP_201_CREATED)
async def create_interview(
    interview_data: InterviewCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new interview session."""

    resume_context = None
    if interview_data.resume_id:
        result = await db.execute(
            select(Resume).where(
                Resume.id == interview_data.resume_id,
                Resume.user_id == user.id,
                Resume.analysis_status == "completed"
            )
        )
        resume = result.scalar_one_or_none()

        if not resume:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Resume not found or not analyzed yet",
            )

        resume_context = resume.extracted_data or {}

    interview = Interview(
        user_id=user.id,
        resume_id=interview_data.resume_id,
        title=interview_data.title,
        status="pending",
        resume_context=resume_context,
        job_description=interview_data.job_description,
        question_style=interview_data.question_style,
        duration_minutes=interview_data.duration_minutes,
        conversation_history=[],
        turn_count=0,
    )

    db.add(interview)
    await db.commit()
    await db.refresh(interview)

    return _interview_to_response(interview)


@router.get("", response_model=list[InterviewResponse])
async def list_interviews(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all interviews for the current user."""
    result = await db.execute(
        select(Interview)
        .where(Interview.user_id == user.id)
        .order_by(Interview.created_at.desc())
    )
    interviews = result.scalars().all()

    return [_interview_to_response(interview) for interview in interviews]


@router.get("/{interview_id}", response_model=InterviewResponse)
async def get_interview(
    interview_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a specific interview by ID."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    return _interview_to_response(interview)


@router.post("/start", response_model=InterviewResponse)
async def start_interview(
    data: InterviewStart,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Start an interview session - marks interview as in_progress.

    NOTE: Greeting is now handled automatically by LangGraph when the agent connects.
    This endpoint just marks the interview as ready. The agent will execute LangGraph
    on first turn, which will automatically route to greeting node.
    """
    result = await db.execute(
        select(Interview).where(
            Interview.id == data.interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Interview is already {interview.status}",
        )

    # Simply mark interview as in_progress
    # LangGraph will handle greeting automatically when agent executes first turn
    interview.status = "in_progress"
    interview.started_at = datetime.utcnow()

    await db.commit()
    await db.refresh(interview)

    logger.info(
        f"Interview {interview.id} marked as in_progress. "
        f"LangGraph will handle greeting automatically on first turn.")

    return _interview_to_response(interview)


@router.post("/respond", response_model=InterviewResponse)
async def respond_to_interview(
    data: InterviewRespond,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit a response to the interview - runs adaptive conversation flow."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == data.interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Interview is not in progress",
        )

    _ensure_interview_within_time_limit(interview)

    try:
        orchestrator = LangGraphInterviewOrchestrator()
        orchestrator.set_db_session(db)

        # Convert interview to state (pass user for name extraction)
        state = interview_to_state(interview, user=user)

        # Execute graph with user response
        state = await orchestrator.execute_step(state, user_response=data.message)

        # Update interview from state
        state_to_interview(state, interview)

        # Check if interview should be closed
        if state.get("should_close") and state.get("current_node") == "closing":
            interview.status = "completed"
            interview.completed_at = datetime.utcnow()
            # Cleanup graph state and cache for completed interview
            try:
                await orchestrator.cleanup_interview(interview.id)
            except Exception as e:
                logger.warning(
                    f"Failed to cleanup interview {interview.id}: {e}", exc_info=True)

        await db.commit()
        await db.refresh(interview)

        return _interview_to_response(interview, state)

    except Exception as e:
        logger.error(
            f"Failed to process interview response: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process response",
        )


@router.post("/complete", response_model=InterviewResponse)
async def complete_interview(
    data: InterviewComplete,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Complete an interview session - runs closing node if not already closed."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == data.interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status == "completed":
        return _interview_to_response(interview)

    if interview.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Interview is not in progress (current status: {interview.status})",
        )

    try:
        orchestrator = LangGraphInterviewOrchestrator()
        orchestrator.set_db_session(db)

        # Convert interview to state (pass user for name extraction)
        state = interview_to_state(interview, user=user)

        # Execute graph - will route to closing node
        # Set next_node to force closing
        state["next_node"] = "closing"
        state = await orchestrator.execute_step(state)

        # Update interview from state
        state_to_interview(state, interview)
        interview.status = "completed"
        interview.completed_at = datetime.utcnow()

        # Cleanup graph state and cache for completed interview
        try:
            await orchestrator.cleanup_interview(interview.id)
        except Exception as e:
            logger.warning(
                f"Failed to cleanup interview {interview.id}: {e}", exc_info=True)

        await db.commit()
        await db.refresh(interview)

        return _interview_to_response(interview, state)

    except Exception as e:
        logger.error(f"Failed to complete interview: {e}", exc_info=True)
        # Still mark as completed even if closing node fails
        interview.status = "completed"
        interview.completed_at = datetime.utcnow()

        # Cleanup graph state and cache for completed interview
        try:
            if orchestrator:
                await orchestrator.cleanup_interview(interview.id)
        except Exception as cleanup_error:
            logger.warning(
                f"Failed to cleanup interview {interview.id}: {cleanup_error}", exc_info=True)

        await db.commit()
        await db.refresh(interview)
        # Try to get state if available
        try:
            state = interview_to_state(interview, user=user)
            return _interview_to_response(interview, state)
        except:
            return _interview_to_response(interview)


@router.post("/submit-code", response_model=InterviewResponse)
async def submit_code_to_interview(
    data: InterviewSubmitCode,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit code for execution and review during an interview."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == data.interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Interview is not in progress",
        )

    _ensure_interview_within_time_limit(interview)

    try:
        orchestrator = LangGraphInterviewOrchestrator()
        orchestrator.set_db_session(db)

        # Convert interview to state (pass user for name extraction)
        state = interview_to_state(interview, user=user)

        # Execute graph with code submission (will route to code_review)
        state = await orchestrator.execute_step(
            state, code=data.code, language=data.language
        )

        # Update interview from state
        state_to_interview(state, interview)

        await db.commit()
        await db.refresh(interview)

        return _interview_to_response(interview, state)

    except Exception as e:
        logger.error(f"Failed to process code submission: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process code submission",
        )


@router.put("/{interview_id}/sandbox/code")
async def update_sandbox_code(
    interview_id: int,
    code: str = Query(..., description="Current code in sandbox"),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Update current sandbox code (for polling).

    Frontend calls this periodically to update the agent's view of current code.
    This enables real-time interaction like a real interviewer watching over your shoulder.
    """
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Interview is not in progress",
        )

    try:
        orchestrator = LangGraphInterviewOrchestrator()
        orchestrator.set_db_session(db)
        state = interview_to_state(interview)

        # Convert interview to state (pass user for name extraction)
        state = interview_to_state(interview, user=user)

        # Update state with current code for polling
        state["current_code"] = code
        if "sandbox" not in state:
            state["sandbox"] = {}
        state["sandbox"]["is_active"] = True
        state["sandbox"]["last_activity_ts"] = datetime.utcnow().timestamp()

        # Get node handler to call helper method (now returns updates, no mutations)
        node_handler = orchestrator._get_node_handler()
        updates = await node_handler.check_sandbox_code_changes(state)

        # Merge updates into state
        state = {**state, **updates}

        # Update interview from state
        state_to_interview(state, interview)
        await db.commit()

        return {"status": "updated", "has_guidance": state.get("next_message") is not None}

    except Exception as e:
        logger.error(f"Failed to update sandbox code: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update sandbox code",
        )


@router.get("/{interview_id}/feedback")
async def get_interview_feedback(
    interview_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get comprehensive feedback for a completed interview."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Interview must be completed to generate feedback",
        )

    try:
        # Prefer the legacy mirror produced by the intelligence report.
        if (
            interview.report_status == "ready"
            and interview.intelligence_report
            and not interview.feedback
        ):
            try:
                report = InterviewIntelligenceReport.model_validate(
                    interview.intelligence_report
                )
                interview.feedback = build_legacy_feedback_mirror(report)
                await db.commit()
            except Exception as mirror_error:
                logger.warning(
                    "Could not mirror report feedback for interview %s: %s",
                    interview.id,
                    mirror_error,
                )

        # Use existing feedback if available
        if interview.feedback and isinstance(interview.feedback, dict):
            # Check if it's comprehensive feedback (has overall_score)
            if "overall_score" in interview.feedback:
                return interview.feedback

        # Generate new comprehensive feedback
        feedback_generator = FeedbackGenerator()

        # Extract code submissions from conversation history
        code_submissions = []
        if interview.conversation_history:
            for msg in interview.conversation_history:
                if msg.get("metadata", {}).get("type") == "code_review":
                    code_submissions.append({
                        "code": msg.get("metadata", {}).get("code", ""),
                        "code_quality": msg.get("metadata", {}).get("code_quality", {}),
                        "execution_result": msg.get("metadata", {}).get("execution_result", {}),
                    })

        feedback = await feedback_generator.generate_feedback(
            conversation_history=interview.conversation_history or [],
            resume_context=interview.resume_context,
            code_submissions=code_submissions,
            topics_covered=interview.feedback.get(
                "topics_covered", []) if interview.feedback else [],
        )

        # Update interview with comprehensive feedback
        interview.feedback = feedback.model_dump()
        await db.commit()

        return feedback.model_dump()

    except Exception as e:
        logger.error(f"Failed to generate feedback: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate feedback",
        )


@router.get("/{interview_id}/report", response_model=InterviewReportEnvelope)
async def get_interview_report(
    interview_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get the stored Interview Intelligence Report and its generation status."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The intelligence report is available after the interview is completed",
        )

    if _recover_stale_report(interview):
        await db.commit()

    return _report_envelope(interview)


@router.post(
    "/{interview_id}/report/generate",
    response_model=InterviewReportEnvelope,
    status_code=status.HTTP_202_ACCEPTED,
)
async def generate_interview_report(
    interview_id: int,
    background_tasks: BackgroundTasks,
    force: bool = Query(
        default=False,
        description="Regenerate an existing report from the stored evidence.",
    ),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Start background generation of the Interview Intelligence Report.

    Generation is idempotent: repeated requests return the current status, and
    a row lock prevents two workers from claiming the same interview.
    """
    result = await db.execute(
        select(Interview)
        .where(Interview.id == interview_id, Interview.user_id == user.id)
        .with_for_update()
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The intelligence report is available after the interview is completed",
        )

    _recover_stale_report(interview)

    if interview.report_status == "ready" and not force:
        return _report_envelope(interview)

    if interview.report_status == "insufficient_data" and not force:
        return _report_envelope(interview)

    if interview.report_status == "generating":
        return _report_envelope(interview)

    interview.report_status = "generating"
    interview.report_started_at = _utcnow()
    interview.report_generated_at = None
    interview.report_error = None
    interview.intelligence_report = None
    await db.commit()

    background_tasks.add_task(_generate_report_background, interview_id)

    return InterviewReportEnvelope(
        status="generating",
        message=(
            "The report is being built from your interview evidence. "
            "It will be saved automatically when it is ready."
        ),
    )


@router.get("/analytics/user")
async def get_user_analytics(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get analytics for the current user."""
    try:
        analytics_service = InterviewAnalytics()
        analytics = await analytics_service.get_user_analytics(user.id, db)
        return analytics
    except Exception as e:
        logger.error(f"Failed to get user analytics: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get analytics",
        )


@router.get("/analytics/skills/progression")
async def get_skill_progression(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get skill progression over time for charts."""
    try:
        analytics_service = InterviewAnalytics()
        progression = await analytics_service.get_skill_progression(user.id, db)
        return progression
    except Exception as e:
        logger.error(f"Failed to get skill progression: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get skill progression",
        )


@router.get("/analytics/skills/averages")
async def get_skill_averages(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get average skill scores across all completed interviews."""
    try:
        analytics_service = InterviewAnalytics()
        averages = await analytics_service.get_skill_averages(user.id, db)
        return averages
    except Exception as e:
        logger.error(f"Failed to get skill averages: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get skill averages",
        )


@router.get("/analytics/skills/compare")
async def compare_interview_skills(
    interview_ids: str = Query(...,
                               description="Comma-separated list of interview IDs"),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Compare skills across multiple interviews."""
    try:
        # Parse comma-separated interview IDs
        interview_id_list = [int(id.strip()) for id in interview_ids.split(
            ",") if id.strip().isdigit()]

        if not interview_id_list:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please provide valid interview IDs (comma-separated)",
            )

        # Verify all interviews belong to user
        result = await db.execute(
            select(Interview).where(
                Interview.id.in_(interview_id_list),
                Interview.user_id == user.id
            )
        )
        interviews = result.scalars().all()

        if len(interviews) != len(interview_id_list):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="One or more interviews not found",
            )

        analytics_service = InterviewAnalytics()
        comparison = await analytics_service.get_skill_comparison(interview_id_list, db)

        # Add interview metadata
        return {
            "comparison": comparison,
            "interviews": [
                {
                    "id": i.id,
                    "title": i.title,
                    "completed_at": i.completed_at.isoformat() if i.completed_at else None,
                }
                for i in interviews
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to compare interview skills: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to compare interview skills",
        )


@router.get("/{interview_id}/skills")
async def get_interview_skill_breakdown(
    interview_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get detailed skill breakdown for a specific interview."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id,
            Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    try:
        analytics_service = InterviewAnalytics()
        breakdown = await analytics_service.get_skill_breakdown(interview_id, db)

        return {
            "interview_id": interview.id,
            "interview_title": interview.title,
            "completed_at": interview.completed_at.isoformat() if interview.completed_at else None,
            "skill_breakdown": breakdown,
        }
    except Exception as e:
        logger.error(f"Failed to get skill breakdown: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get skill breakdown",
        )


@router.get("/{interview_id}/insights")
async def get_interview_insights(
    interview_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get detailed insights for a specific interview."""
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id, Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    try:
        analytics_service = InterviewAnalytics()
        insights = await analytics_service.get_interview_insights(interview_id, db)
        return insights
    except Exception as e:
        logger.error(f"Failed to get interview insights: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get insights",
        )


@router.delete("/{interview_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_interview(
    interview_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete an interview and clean up associated resources."""
    # Find the interview
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id,
            Interview.user_id == user.id
        )
    )
    interview = result.scalar_one_or_none()

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    try:
        # Delete associated LiveKit room if it exists
        room_name = f"interview-{interview_id}"
        try:
            livekit_service = LiveKitService()
            await livekit_service.delete_room(room_name)
            logger.info(f"Deleted LiveKit room: {room_name}")
        except Exception as e:
            # Don't fail if room doesn't exist or can't be deleted
            logger.warning(f"Could not delete LiveKit room {room_name}: {e}")

        # Delete the interview from database
        await db.delete(interview)
        await db.commit()

        logger.info(f"Deleted interview {interview_id} for user {user.id}")
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    except Exception as e:
        logger.error(
            f"Failed to delete interview {interview_id}: {e}", exc_info=True)
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete interview",
        )


def _interview_to_response(interview: Interview, state: dict | None = None) -> InterviewResponse:
    """Convert Interview model to InterviewResponse schema.

    Args:
        interview: Interview model
        state: Optional InterviewState dict to extract sandbox from
    """
    # Get current message from last assistant message in conversation_history
    current_message = None
    if interview.conversation_history:
        for msg in reversed(interview.conversation_history):
            if msg.get("role") == "assistant":
                current_message = msg.get("content")
                break

    # Extract sandbox state if available
    sandbox_state = None
    if state and "sandbox" in state:
        sandbox_state = state["sandbox"]
    elif interview.resume_context and isinstance(interview.resume_context, dict):
        # Fallback: check if sandbox was stored in resume_context (temporary)
        sandbox_state = interview.resume_context.get("_sandbox")

    return InterviewResponse(
        id=interview.id,
        user_id=interview.user_id,
        resume_id=interview.resume_id,
        title=interview.title,
        status=interview.status,
        conversation_history=interview.conversation_history,
        resume_context=interview.resume_context,
        job_description=interview.job_description,
        question_style=getattr(interview, "question_style", "mixed") or "mixed",
        duration_minutes=(
            getattr(interview, "duration_minutes", None)
            or settings.INTERVIEW_DURATION_MINUTES
        ),
        feedback=interview.feedback,
        report_status=getattr(interview, "report_status", "not_generated") or "not_generated",
        report_generated_at=(
            interview.report_generated_at.isoformat()
            if getattr(interview, "report_generated_at", None) else None
        ),
        turn_count=interview.turn_count,
        current_message=current_message,
        sandbox=sandbox_state,
        started_at=interview.started_at.isoformat() if interview.started_at else None,
        completed_at=interview.completed_at.isoformat() if interview.completed_at else None,
        created_at=interview.created_at.isoformat(),
        updated_at=interview.updated_at.isoformat(),
    )
