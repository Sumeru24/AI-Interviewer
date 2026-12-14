# File: `src/api/v1/endpoints/interviews.py`

## 1. File Path

- Repository path: `src/api/v1/endpoints/interviews.py`
- Source file line count: 1121

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `from datetime import datetime, timedelta, timezone` |
| 5 | `from typing import Annotated` |
| 6 | `from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status, Query` |
| 7 | `from fastapi.responses import Response` |
| 8 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 9 | `from sqlalchemy import select` |
| 11 | `from src.core.database import AsyncSessionLocal, get_db` |
| 12 | `from src.models.user import User` |
| 13 | `from src.models.resume import Resume` |
| 14 | `from src.models.interview import Interview` |
| 15 | `from src.schemas.interview import (
    InterviewCreate,
    InterviewResponse,
    InterviewStart,
    InterviewRespond,
    InterviewComplete,
    InterviewSubmitCode,
)` |
| 23 | `from src.schemas.report import InterviewIntelligenceReport, InterviewReportEnvelope` |
| 24 | `from src.services.orchestrator.langgraph_orchestrator import LangGraphInterviewOrchestrator` |
| 25 | `from src.services.data.state_manager import interview_to_state, state_to_interview` |
| 26 | `from src.services.analysis.feedback_generator import FeedbackGenerator` |
| 27 | `from src.services.analysis.intelligence_report import (
    IntelligenceReportService,
    build_legacy_feedback_mirror,
)` |
| 31 | `from src.services.analytics.analytics_service import InterviewAnalytics` |
| 32 | `from src.services.voice.livekit_service import LiveKitService` |
| 33 | `from src.api.v1.dependencies import get_current_user` |
| 34 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 42 | Function | `_utcnow` |
| 46 | Function | `_report_stale` |
| 57 | Function | `_recover_stale_report` |
| 73 | Function | `_report_envelope` |
| 143 | Async function | `_generate_report_background` |
| 226 | Function | `_ensure_interview_within_time_limit` |
| 246 | Async function | `create_interview` |
| 293 | Async function | `list_interviews` |
| 309 | Async function | `get_interview` |
| 332 | Async function | `start_interview` |
| 378 | Async function | `respond_to_interview` |
| 444 | Async function | `complete_interview` |
| 526 | Async function | `submit_code_to_interview` |
| 582 | Async function | `update_sandbox_code` |
| 650 | Async function | `get_interview_feedback` |
| 738 | Async function | `get_interview_report` |
| 774 | Async function | `generate_interview_report` |
| 838 | Async function | `get_user_analytics` |
| 856 | Async function | `get_skill_progression` |
| 874 | Async function | `get_skill_averages` |
| 892 | Async function | `compare_interview_skills` |
| 951 | Async function | `get_interview_skill_breakdown` |
| 990 | Async function | `get_interview_insights` |
| 1022 | Async function | `delete_interview` |
| 1071 | Function | `_interview_to_response` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Interview management endpoints."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `from datetime import datetime, timedelta, timezone` |
| 5 | `from typing import Annotated` |
| 6 | `from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status, Query` |
| 7 | `from fastapi.responses import Response` |
| 8 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 9 | `from sqlalchemy import select` |
| 10 | `` |
| 11 | `from src.core.database import AsyncSessionLocal, get_db` |
| 12 | `from src.models.user import User` |
| 13 | `from src.models.resume import Resume` |
| 14 | `from src.models.interview import Interview` |
| 15 | `from src.schemas.interview import (` |
| 16 | `    InterviewCreate,` |
| 17 | `    InterviewResponse,` |
| 18 | `    InterviewStart,` |
| 19 | `    InterviewRespond,` |
| 20 | `    InterviewComplete,` |
| 21 | `    InterviewSubmitCode,` |
| 22 | `)` |
| 23 | `from src.schemas.report import InterviewIntelligenceReport, InterviewReportEnvelope` |
| 24 | `from src.services.orchestrator.langgraph_orchestrator import LangGraphInterviewOrchestrator` |
| 25 | `from src.services.data.state_manager import interview_to_state, state_to_interview` |
| 26 | `from src.services.analysis.feedback_generator import FeedbackGenerator` |
| 27 | `from src.services.analysis.intelligence_report import (` |
| 28 | `    IntelligenceReportService,` |
| 29 | `    build_legacy_feedback_mirror,` |
| 30 | `)` |
| 31 | `from src.services.analytics.analytics_service import InterviewAnalytics` |
| 32 | `from src.services.voice.livekit_service import LiveKitService` |
| 33 | `from src.api.v1.dependencies import get_current_user` |
| 34 | `from src.core.config import settings` |
| 35 | `` |
| 36 | `logger = logging.getLogger(__name__)` |
| 37 | `router = APIRouter()` |
| 38 | `` |
| 39 | `REPORT_STALE_AFTER = timedelta(minutes=10)` |
| 40 | `` |
| 41 | `` |
| 42 | `def _utcnow() -&gt; datetime:` |
| 43 | `    return datetime.now(timezone.utc)` |
| 44 | `` |
| 45 | `` |
| 46 | `def _report_stale(interview: Interview) -&gt; bool:` |
| 47 | `    if interview.report_status != "generating":` |
| 48 | `        return False` |
| 49 | `    started = interview.report_started_at` |
| 50 | `    if not started:` |
| 51 | `        return True` |
| 52 | `    if started.tzinfo is None:` |
| 53 | `        started = started.replace(tzinfo=timezone.utc)` |
| 54 | `    return _utcnow() - started &gt; REPORT_STALE_AFTER` |
| 55 | `` |
| 56 | `` |
| 57 | `def _recover_stale_report(interview: Interview) -&gt; bool:` |
| 58 | `    """Mark a stalled background generation as failed so it can be retried."""` |
| 59 | `    if not _report_stale(interview):` |
| 60 | `        return False` |
| 61 | `    interview.report_status = "failed"` |
| 62 | `    interview.report_started_at = None` |
| 63 | `    interview.report_error = (` |
| 64 | `        "Report generation did not finish in time. Please try again."` |
| 65 | `    )` |
| 66 | `    logger.warning(` |
| 67 | `        "Recovered stale intelligence report generation for interview %s",` |
| 68 | `        interview.id,` |
| 69 | `    )` |
| 70 | `    return True` |
| 71 | `` |
| 72 | `` |
| 73 | `def _report_envelope(interview: Interview) -&gt; InterviewReportEnvelope:` |
| 74 | `    status_value = interview.report_status or "not_generated"` |
| 75 | `    generated_at = interview.report_generated_at` |
| 76 | `` |
| 77 | `    if status_value == "ready" and interview.intelligence_report:` |
| 78 | `        try:` |
| 79 | `            report = InterviewIntelligenceReport.model_validate(` |
| 80 | `                interview.intelligence_report` |
| 81 | `            )` |
| 82 | `            return InterviewReportEnvelope(` |
| 83 | `                status="ready",` |
| 84 | `                report=report,` |
| 85 | `                generated_at=generated_at,` |
| 86 | `            )` |
| 87 | `        except Exception as error:` |
| 88 | `            logger.error(` |
| 89 | `                "Stored intelligence report for interview %s could not be parsed: %s",` |
| 90 | `                interview.id,` |
| 91 | `                error,` |
| 92 | `            )` |
| 93 | `            return InterviewReportEnvelope(` |
| 94 | `                status="failed",` |
| 95 | `                generated_at=generated_at,` |
| 96 | `                error=(` |
| 97 | `                    "The stored report could not be read. Regenerate it to "` |
| 98 | `                    "rebuild the report from the interview evidence."` |
| 99 | `                ),` |
| 100 | `            )` |
| 101 | `` |
| 102 | `    if status_value == "generating":` |
| 103 | `        return InterviewReportEnvelope(` |
| 104 | `            status="generating",` |
| 105 | `            generated_at=generated_at,` |
| 106 | `            message=(` |
| 107 | `                "The report is being built from your interview evidence. "` |
| 108 | `                "It will be saved automatically when it is ready."` |
| 109 | `            ),` |
| 110 | `        )` |
| 111 | `` |
| 112 | `    if status_value == "insufficient_data":` |
| 113 | `        details = (` |
| 114 | `            interview.intelligence_report` |
| 115 | `            if isinstance(interview.intelligence_report, dict)` |
| 116 | `            else {}` |
| 117 | `        )` |
| 118 | `        return InterviewReportEnvelope(` |
| 119 | `            status="insufficient_data",` |
| 120 | `            generated_at=generated_at,` |
| 121 | `            message=details.get("reason") or interview.report_error or (` |
| 122 | `                "There was not enough interview evidence to generate a report."` |
| 123 | `            ),` |
| 124 | `            details=details or None,` |
| 125 | `        )` |
| 126 | `` |
| 127 | `    if status_value == "failed":` |
| 128 | `        return InterviewReportEnvelope(` |
| 129 | `            status="failed",` |
| 130 | `            generated_at=generated_at,` |
| 131 | `            error=interview.report_error or (` |
| 132 | `                "Report generation failed. Please try again."` |
| 133 | `            ),` |
| 134 | `        )` |
| 135 | `` |
| 136 | `    return InterviewReportEnvelope(` |
| 137 | `        status="not_generated",` |
| 138 | `        generated_at=generated_at,` |
| 139 | `        message="No intelligence report has been generated for this interview yet.",` |
| 140 | `    )` |
| 141 | `` |
| 142 | `` |
| 143 | `async def _generate_report_background(interview_id: int) -&gt; None:` |
| 144 | `    """Generate and persist a report using its own database session."""` |
| 145 | `    async with AsyncSessionLocal() as session:` |
| 146 | `        try:` |
| 147 | `            result = await session.execute(` |
| 148 | `                select(Interview).where(Interview.id == interview_id)` |
| 149 | `            )` |
| 150 | `            interview = result.scalar_one_or_none()` |
| 151 | `            if not interview:` |
| 152 | `                logger.error(` |
| 153 | `                    "Cannot generate report for missing interview %s", interview_id` |
| 154 | `                )` |
| 155 | `                return` |
| 156 | `            if interview.report_status != "generating":` |
| 157 | `                logger.info(` |
| 158 | `                    "Skipping report generation for interview %s (status=%s)",` |
| 159 | `                    interview_id,` |
| 160 | `                    interview.report_status,` |
| 161 | `                )` |
| 162 | `                return` |
| 163 | `` |
| 164 | `            user_result = await session.execute(` |
| 165 | `                select(User).where(User.id == interview.user_id)` |
| 166 | `            )` |
| 167 | `            user = user_result.scalar_one_or_none()` |
| 168 | `` |
| 169 | `            service = IntelligenceReportService()` |
| 170 | `            outcome = await service.generate(` |
| 171 | `                interview,` |
| 172 | `                candidate_name=user.full_name if user else None,` |
| 173 | `            )` |
| 174 | `` |
| 175 | `            if outcome.report is None:` |
| 176 | `                interview.intelligence_report = outcome.details` |
| 177 | `                interview.report_status = "insufficient_data"` |
| 178 | `                interview.report_started_at = None` |
| 179 | `                interview.report_generated_at = _utcnow()` |
| 180 | `                interview.report_error = outcome.insufficient_reason` |
| 181 | `            else:` |
| 182 | `                report = outcome.report` |
| 183 | `                interview.intelligence_report = report.model_dump(mode="json")` |
| 184 | `                interview.feedback = build_legacy_feedback_mirror(report)` |
| 185 | `                interview.report_status = "ready"` |
| 186 | `                interview.report_started_at = None` |
| 187 | `                interview.report_generated_at = _utcnow()` |
| 188 | `                interview.report_error = None` |
| 189 | `` |
| 190 | `            await session.commit()` |
| 191 | `            logger.info(` |
| 192 | `                "Intelligence report for interview %s completed with status %s",` |
| 193 | `                interview_id,` |
| 194 | `                interview.report_status,` |
| 195 | `            )` |
| 196 | `        except Exception as error:` |
| 197 | `            logger.error(` |
| 198 | `                "Intelligence report generation failed for interview %s: %s",` |
| 199 | `                interview_id,` |
| 200 | `                error,` |
| 201 | `                exc_info=True,` |
| 202 | `            )` |
| 203 | `            await session.rollback()` |
| 204 | `            try:` |
| 205 | `                async with AsyncSessionLocal() as fail_session:` |
| 206 | `                    fail_result = await fail_session.execute(` |
| 207 | `                        select(Interview).where(Interview.id == interview_id)` |
| 208 | `                    )` |
| 209 | `                    failed_interview = fail_result.scalar_one_or_none()` |
| 210 | `                    if failed_interview:` |
| 211 | `                        failed_interview.report_status = "failed"` |
| 212 | `                        failed_interview.report_started_at = None` |
| 213 | `                        failed_interview.report_error = (` |
| 214 | `                            "Report generation failed while analysing the "` |
| 215 | `                            "interview. Please try again."` |
| 216 | `                        )` |
| 217 | `                        await fail_session.commit()` |
| 218 | `            except Exception:` |
| 219 | `                logger.exception(` |
| 220 | `                    "Could not record report failure for interview %s",` |
| 221 | `                    interview_id,` |
| 222 | `                )` |
| 223 | `` |
| 224 | `` |
| 225 | `` |
| 226 | `def _ensure_interview_within_time_limit(interview: Interview) -&gt; None:` |
| 227 | `    if interview.status != "in_progress" or not interview.started_at:` |
| 228 | `        return` |
| 229 | `` |
| 230 | `    started_at = interview.started_at` |
| 231 | `    if started_at.tzinfo is None:` |
| 232 | `        started_at = started_at.replace(tzinfo=timezone.utc)` |
| 233 | `    duration_minutes = (` |
| 234 | `        getattr(interview, "duration_minutes", None)` |
| 235 | `        or settings.INTERVIEW_DURATION_MINUTES` |
| 236 | `    )` |
| 237 | `    elapsed = _utcnow() - started_at` |
| 238 | `    if elapsed.total_seconds() &gt;= duration_minutes * 60:` |
| 239 | `        raise HTTPException(` |
| 240 | `            status_code=status.HTTP_410_GONE,` |
| 241 | `            detail=f"Interview time limit of {duration_minutes} minutes has ended",` |
| 242 | `        )` |
| 243 | `` |
| 244 | `` |
| 245 | `@router.post("", response_model=InterviewResponse, status_code=status.HTTP_201_CREATED)` |
| 246 | `async def create_interview(` |
| 247 | `    interview_data: InterviewCreate,` |
| 248 | `    user: User = Depends(get_current_user),` |
| 249 | `    db: AsyncSession = Depends(get_db),` |
| 250 | `):` |
| 251 | `    """Create a new interview session."""` |
| 252 | `` |
| 253 | `    resume_context = None` |
| 254 | `    if interview_data.resume_id:` |
| 255 | `        result = await db.execute(` |
| 256 | `            select(Resume).where(` |
| 257 | `                Resume.id == interview_data.resume_id,` |
| 258 | `                Resume.user_id == user.id,` |
| 259 | `                Resume.analysis_status == "completed"` |
| 260 | `            )` |
| 261 | `        )` |
| 262 | `        resume = result.scalar_one_or_none()` |
| 263 | `` |
| 264 | `        if not resume:` |
| 265 | `            raise HTTPException(` |
| 266 | `                status_code=status.HTTP_404_NOT_FOUND,` |
| 267 | `                detail="Resume not found or not analyzed yet",` |
| 268 | `            )` |
| 269 | `` |
| 270 | `        resume_context = resume.extracted_data or {}` |
| 271 | `` |
| 272 | `    interview = Interview(` |
| 273 | `        user_id=user.id,` |
| 274 | `        resume_id=interview_data.resume_id,` |
| 275 | `        title=interview_data.title,` |
| 276 | `        status="pending",` |
| 277 | `        resume_context=resume_context,` |
| 278 | `        job_description=interview_data.job_description,` |
| 279 | `        question_style=interview_data.question_style,` |
| 280 | `        duration_minutes=interview_data.duration_minutes,` |
| 281 | `        conversation_history=[],` |
| 282 | `        turn_count=0,` |
| 283 | `    )` |
| 284 | `` |
| 285 | `    db.add(interview)` |
| 286 | `    await db.commit()` |
| 287 | `    await db.refresh(interview)` |
| 288 | `` |
| 289 | `    return _interview_to_response(interview)` |
| 290 | `` |
| 291 | `` |
| 292 | `@router.get("", response_model=list[InterviewResponse])` |
| 293 | `async def list_interviews(` |
| 294 | `    user: User = Depends(get_current_user),` |
| 295 | `    db: AsyncSession = Depends(get_db),` |
| 296 | `):` |
| 297 | `    """List all interviews for the current user."""` |
| 298 | `    result = await db.execute(` |
| 299 | `        select(Interview)` |
| 300 | `        .where(Interview.user_id == user.id)` |
| 301 | `        .order_by(Interview.created_at.desc())` |
| 302 | `    )` |
| 303 | `    interviews = result.scalars().all()` |
| 304 | `` |
| 305 | `    return [_interview_to_response(interview) for interview in interviews]` |
| 306 | `` |
| 307 | `` |
| 308 | `@router.get("/{interview_id}", response_model=InterviewResponse)` |
| 309 | `async def get_interview(` |
| 310 | `    interview_id: int,` |
| 311 | `    user: User = Depends(get_current_user),` |
| 312 | `    db: AsyncSession = Depends(get_db),` |
| 313 | `):` |
| 314 | `    """Get a specific interview by ID."""` |
| 315 | `    result = await db.execute(` |
| 316 | `        select(Interview).where(` |
| 317 | `            Interview.id == interview_id, Interview.user_id == user.id` |
| 318 | `        )` |
| 319 | `    )` |
| 320 | `    interview = result.scalar_one_or_none()` |
| 321 | `` |
| 322 | `    if not interview:` |
| 323 | `        raise HTTPException(` |
| 324 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 325 | `            detail="Interview not found",` |
| 326 | `        )` |
| 327 | `` |
| 328 | `    return _interview_to_response(interview)` |
| 329 | `` |
| 330 | `` |
| 331 | `@router.post("/start", response_model=InterviewResponse)` |
| 332 | `async def start_interview(` |
| 333 | `    data: InterviewStart,` |
| 334 | `    user: User = Depends(get_current_user),` |
| 335 | `    db: AsyncSession = Depends(get_db),` |
| 336 | `):` |
| 337 | `    """Start an interview session - marks interview as in_progress.` |
| 338 | `` |
| 339 | `    NOTE: Greeting is now handled automatically by LangGraph when the agent connects.` |
| 340 | `    This endpoint just marks the interview as ready. The agent will execute LangGraph` |
| 341 | `    on first turn, which will automatically route to greeting node.` |
| 342 | `    """` |
| 343 | `    result = await db.execute(` |
| 344 | `        select(Interview).where(` |
| 345 | `            Interview.id == data.interview_id, Interview.user_id == user.id` |
| 346 | `        )` |
| 347 | `    )` |
| 348 | `    interview = result.scalar_one_or_none()` |
| 349 | `` |
| 350 | `    if not interview:` |
| 351 | `        raise HTTPException(` |
| 352 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 353 | `            detail="Interview not found",` |
| 354 | `        )` |
| 355 | `` |
| 356 | `    if interview.status != "pending":` |
| 357 | `        raise HTTPException(` |
| 358 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 359 | `            detail=f"Interview is already {interview.status}",` |
| 360 | `        )` |
| 361 | `` |
| 362 | `    # Simply mark interview as in_progress` |
| 363 | `    # LangGraph will handle greeting automatically when agent executes first turn` |
| 364 | `    interview.status = "in_progress"` |
| 365 | `    interview.started_at = datetime.utcnow()` |
| 366 | `` |
| 367 | `    await db.commit()` |
| 368 | `    await db.refresh(interview)` |
| 369 | `` |
| 370 | `    logger.info(` |
| 371 | `        f"Interview {interview.id} marked as in_progress. "` |
| 372 | `        f"LangGraph will handle greeting automatically on first turn.")` |
| 373 | `` |
| 374 | `    return _interview_to_response(interview)` |
| 375 | `` |
| 376 | `` |
| 377 | `@router.post("/respond", response_model=InterviewResponse)` |
| 378 | `async def respond_to_interview(` |
| 379 | `    data: InterviewRespond,` |
| 380 | `    user: User = Depends(get_current_user),` |
| 381 | `    db: AsyncSession = Depends(get_db),` |
| 382 | `):` |
| 383 | `    """Submit a response to the interview - runs adaptive conversation flow."""` |
| 384 | `    result = await db.execute(` |
| 385 | `        select(Interview).where(` |
| 386 | `            Interview.id == data.interview_id, Interview.user_id == user.id` |
| 387 | `        )` |
| 388 | `    )` |
| 389 | `    interview = result.scalar_one_or_none()` |
| 390 | `` |
| 391 | `    if not interview:` |
| 392 | `        raise HTTPException(` |
| 393 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 394 | `            detail="Interview not found",` |
| 395 | `        )` |
| 396 | `` |
| 397 | `    if interview.status != "in_progress":` |
| 398 | `        raise HTTPException(` |
| 399 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 400 | `            detail="Interview is not in progress",` |
| 401 | `        )` |
| 402 | `` |
| 403 | `    _ensure_interview_within_time_limit(interview)` |
| 404 | `` |
| 405 | `    try:` |
| 406 | `        orchestrator = LangGraphInterviewOrchestrator()` |
| 407 | `        orchestrator.set_db_session(db)` |
| 408 | `` |
| 409 | `        # Convert interview to state (pass user for name extraction)` |
| 410 | `        state = interview_to_state(interview, user=user)` |
| 411 | `` |
| 412 | `        # Execute graph with user response` |
| 413 | `        state = await orchestrator.execute_step(state, user_response=data.message)` |
| 414 | `` |
| 415 | `        # Update interview from state` |
| 416 | `        state_to_interview(state, interview)` |
| 417 | `` |
| 418 | `        # Check if interview should be closed` |
| 419 | `        if state.get("should_close") and state.get("current_node") == "closing":` |
| 420 | `            interview.status = "completed"` |
| 421 | `            interview.completed_at = datetime.utcnow()` |
| 422 | `            # Cleanup graph state and cache for completed interview` |
| 423 | `            try:` |
| 424 | `                await orchestrator.cleanup_interview(interview.id)` |
| 425 | `            except Exception as e:` |
| 426 | `                logger.warning(` |
| 427 | `                    f"Failed to cleanup interview {interview.id}: {e}", exc_info=True)` |
| 428 | `` |
| 429 | `        await db.commit()` |
| 430 | `        await db.refresh(interview)` |
| 431 | `` |
| 432 | `        return _interview_to_response(interview, state)` |
| 433 | `` |
| 434 | `    except Exception as e:` |
| 435 | `        logger.error(` |
| 436 | `            f"Failed to process interview response: {e}", exc_info=True)` |
| 437 | `        raise HTTPException(` |
| 438 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 439 | `            detail="Failed to process response",` |
| 440 | `        )` |
| 441 | `` |
| 442 | `` |
| 443 | `@router.post("/complete", response_model=InterviewResponse)` |
| 444 | `async def complete_interview(` |
| 445 | `    data: InterviewComplete,` |
| 446 | `    user: User = Depends(get_current_user),` |
| 447 | `    db: AsyncSession = Depends(get_db),` |
| 448 | `):` |
| 449 | `    """Complete an interview session - runs closing node if not already closed."""` |
| 450 | `    result = await db.execute(` |
| 451 | `        select(Interview).where(` |
| 452 | `            Interview.id == data.interview_id, Interview.user_id == user.id` |
| 453 | `        )` |
| 454 | `    )` |
| 455 | `    interview = result.scalar_one_or_none()` |
| 456 | `` |
| 457 | `    if not interview:` |
| 458 | `        raise HTTPException(` |
| 459 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 460 | `            detail="Interview not found",` |
| 461 | `        )` |
| 462 | `` |
| 463 | `    if interview.status == "completed":` |
| 464 | `        return _interview_to_response(interview)` |
| 465 | `` |
| 466 | `    if interview.status != "in_progress":` |
| 467 | `        raise HTTPException(` |
| 468 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 469 | `            detail=f"Interview is not in progress (current status: {interview.status})",` |
| 470 | `        )` |
| 471 | `` |
| 472 | `    try:` |
| 473 | `        orchestrator = LangGraphInterviewOrchestrator()` |
| 474 | `        orchestrator.set_db_session(db)` |
| 475 | `` |
| 476 | `        # Convert interview to state (pass user for name extraction)` |
| 477 | `        state = interview_to_state(interview, user=user)` |
| 478 | `` |
| 479 | `        # Execute graph - will route to closing node` |
| 480 | `        # Set next_node to force closing` |
| 481 | `        state["next_node"] = "closing"` |
| 482 | `        state = await orchestrator.execute_step(state)` |
| 483 | `` |
| 484 | `        # Update interview from state` |
| 485 | `        state_to_interview(state, interview)` |
| 486 | `        interview.status = "completed"` |
| 487 | `        interview.completed_at = datetime.utcnow()` |
| 488 | `` |
| 489 | `        # Cleanup graph state and cache for completed interview` |
| 490 | `        try:` |
| 491 | `            await orchestrator.cleanup_interview(interview.id)` |
| 492 | `        except Exception as e:` |
| 493 | `            logger.warning(` |
| 494 | `                f"Failed to cleanup interview {interview.id}: {e}", exc_info=True)` |
| 495 | `` |
| 496 | `        await db.commit()` |
| 497 | `        await db.refresh(interview)` |
| 498 | `` |
| 499 | `        return _interview_to_response(interview, state)` |
| 500 | `` |
| 501 | `    except Exception as e:` |
| 502 | `        logger.error(f"Failed to complete interview: {e}", exc_info=True)` |
| 503 | `        # Still mark as completed even if closing node fails` |
| 504 | `        interview.status = "completed"` |
| 505 | `        interview.completed_at = datetime.utcnow()` |
| 506 | `` |
| 507 | `        # Cleanup graph state and cache for completed interview` |
| 508 | `        try:` |
| 509 | `            if orchestrator:` |
| 510 | `                await orchestrator.cleanup_interview(interview.id)` |
| 511 | `        except Exception as cleanup_error:` |
| 512 | `            logger.warning(` |
| 513 | `                f"Failed to cleanup interview {interview.id}: {cleanup_error}", exc_info=True)` |
| 514 | `` |
| 515 | `        await db.commit()` |
| 516 | `        await db.refresh(interview)` |
| 517 | `        # Try to get state if available` |
| 518 | `        try:` |
| 519 | `            state = interview_to_state(interview, user=user)` |
| 520 | `            return _interview_to_response(interview, state)` |
| 521 | `        except:` |
| 522 | `            return _interview_to_response(interview)` |
| 523 | `` |
| 524 | `` |
| 525 | `@router.post("/submit-code", response_model=InterviewResponse)` |
| 526 | `async def submit_code_to_interview(` |
| 527 | `    data: InterviewSubmitCode,` |
| 528 | `    user: User = Depends(get_current_user),` |
| 529 | `    db: AsyncSession = Depends(get_db),` |
| 530 | `):` |
| 531 | `    """Submit code for execution and review during an interview."""` |
| 532 | `    result = await db.execute(` |
| 533 | `        select(Interview).where(` |
| 534 | `            Interview.id == data.interview_id, Interview.user_id == user.id` |
| 535 | `        )` |
| 536 | `    )` |
| 537 | `    interview = result.scalar_one_or_none()` |
| 538 | `` |
| 539 | `    if not interview:` |
| 540 | `        raise HTTPException(` |
| 541 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 542 | `            detail="Interview not found",` |
| 543 | `        )` |
| 544 | `` |
| 545 | `    if interview.status != "in_progress":` |
| 546 | `        raise HTTPException(` |
| 547 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 548 | `            detail="Interview is not in progress",` |
| 549 | `        )` |
| 550 | `` |
| 551 | `    _ensure_interview_within_time_limit(interview)` |
| 552 | `` |
| 553 | `    try:` |
| 554 | `        orchestrator = LangGraphInterviewOrchestrator()` |
| 555 | `        orchestrator.set_db_session(db)` |
| 556 | `` |
| 557 | `        # Convert interview to state (pass user for name extraction)` |
| 558 | `        state = interview_to_state(interview, user=user)` |
| 559 | `` |
| 560 | `        # Execute graph with code submission (will route to code_review)` |
| 561 | `        state = await orchestrator.execute_step(` |
| 562 | `            state, code=data.code, language=data.language` |
| 563 | `        )` |
| 564 | `` |
| 565 | `        # Update interview from state` |
| 566 | `        state_to_interview(state, interview)` |
| 567 | `` |
| 568 | `        await db.commit()` |
| 569 | `        await db.refresh(interview)` |
| 570 | `` |
| 571 | `        return _interview_to_response(interview, state)` |
| 572 | `` |
| 573 | `    except Exception as e:` |
| 574 | `        logger.error(f"Failed to process code submission: {e}", exc_info=True)` |
| 575 | `        raise HTTPException(` |
| 576 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 577 | `            detail="Failed to process code submission",` |
| 578 | `        )` |
| 579 | `` |
| 580 | `` |
| 581 | `@router.put("/{interview_id}/sandbox/code")` |
| 582 | `async def update_sandbox_code(` |
| 583 | `    interview_id: int,` |
| 584 | `    code: str = Query(..., description="Current code in sandbox"),` |
| 585 | `    user: User = Depends(get_current_user),` |
| 586 | `    db: AsyncSession = Depends(get_db),` |
| 587 | `):` |
| 588 | `    """` |
| 589 | `    Update current sandbox code (for polling).` |
| 590 | `` |
| 591 | `    Frontend calls this periodically to update the agent's view of current code.` |
| 592 | `    This enables real-time interaction like a real interviewer watching over your shoulder.` |
| 593 | `    """` |
| 594 | `    result = await db.execute(` |
| 595 | `        select(Interview).where(` |
| 596 | `            Interview.id == interview_id, Interview.user_id == user.id` |
| 597 | `        )` |
| 598 | `    )` |
| 599 | `    interview = result.scalar_one_or_none()` |
| 600 | `` |
| 601 | `    if not interview:` |
| 602 | `        raise HTTPException(` |
| 603 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 604 | `            detail="Interview not found",` |
| 605 | `        )` |
| 606 | `` |
| 607 | `    if interview.status != "in_progress":` |
| 608 | `        raise HTTPException(` |
| 609 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 610 | `            detail="Interview is not in progress",` |
| 611 | `        )` |
| 612 | `` |
| 613 | `    try:` |
| 614 | `        orchestrator = LangGraphInterviewOrchestrator()` |
| 615 | `        orchestrator.set_db_session(db)` |
| 616 | `        state = interview_to_state(interview)` |
| 617 | `` |
| 618 | `        # Convert interview to state (pass user for name extraction)` |
| 619 | `        state = interview_to_state(interview, user=user)` |
| 620 | `` |
| 621 | `        # Update state with current code for polling` |
| 622 | `        state["current_code"] = code` |
| 623 | `        if "sandbox" not in state:` |
| 624 | `            state["sandbox"] = {}` |
| 625 | `        state["sandbox"]["is_active"] = True` |
| 626 | `        state["sandbox"]["last_activity_ts"] = datetime.utcnow().timestamp()` |
| 627 | `` |
| 628 | `        # Get node handler to call helper method (now returns updates, no mutations)` |
| 629 | `        node_handler = orchestrator._get_node_handler()` |
| 630 | `        updates = await node_handler.check_sandbox_code_changes(state)` |
| 631 | `` |
| 632 | `        # Merge updates into state` |
| 633 | `        state = {**state, **updates}` |
| 634 | `` |
| 635 | `        # Update interview from state` |
| 636 | `        state_to_interview(state, interview)` |
| 637 | `        await db.commit()` |
| 638 | `` |
| 639 | `        return {"status": "updated", "has_guidance": state.get("next_message") is not None}` |
| 640 | `` |
| 641 | `    except Exception as e:` |
| 642 | `        logger.error(f"Failed to update sandbox code: {e}", exc_info=True)` |
| 643 | `        raise HTTPException(` |
| 644 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 645 | `            detail="Failed to update sandbox code",` |
| 646 | `        )` |
| 647 | `` |
| 648 | `` |
| 649 | `@router.get("/{interview_id}/feedback")` |
| 650 | `async def get_interview_feedback(` |
| 651 | `    interview_id: int,` |
| 652 | `    user: User = Depends(get_current_user),` |
| 653 | `    db: AsyncSession = Depends(get_db),` |
| 654 | `):` |
| 655 | `    """Get comprehensive feedback for a completed interview."""` |
| 656 | `    result = await db.execute(` |
| 657 | `        select(Interview).where(` |
| 658 | `            Interview.id == interview_id, Interview.user_id == user.id` |
| 659 | `        )` |
| 660 | `    )` |
| 661 | `    interview = result.scalar_one_or_none()` |
| 662 | `` |
| 663 | `    if not interview:` |
| 664 | `        raise HTTPException(` |
| 665 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 666 | `            detail="Interview not found",` |
| 667 | `        )` |
| 668 | `` |
| 669 | `    if interview.status != "completed":` |
| 670 | `        raise HTTPException(` |
| 671 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 672 | `            detail="Interview must be completed to generate feedback",` |
| 673 | `        )` |
| 674 | `` |
| 675 | `    try:` |
| 676 | `        # Prefer the legacy mirror produced by the intelligence report.` |
| 677 | `        if (` |
| 678 | `            interview.report_status == "ready"` |
| 679 | `            and interview.intelligence_report` |
| 680 | `            and not interview.feedback` |
| 681 | `        ):` |
| 682 | `            try:` |
| 683 | `                report = InterviewIntelligenceReport.model_validate(` |
| 684 | `                    interview.intelligence_report` |
| 685 | `                )` |
| 686 | `                interview.feedback = build_legacy_feedback_mirror(report)` |
| 687 | `                await db.commit()` |
| 688 | `            except Exception as mirror_error:` |
| 689 | `                logger.warning(` |
| 690 | `                    "Could not mirror report feedback for interview %s: %s",` |
| 691 | `                    interview.id,` |
| 692 | `                    mirror_error,` |
| 693 | `                )` |
| 694 | `` |
| 695 | `        # Use existing feedback if available` |
| 696 | `        if interview.feedback and isinstance(interview.feedback, dict):` |
| 697 | `            # Check if it's comprehensive feedback (has overall_score)` |
| 698 | `            if "overall_score" in interview.feedback:` |
| 699 | `                return interview.feedback` |
| 700 | `` |
| 701 | `        # Generate new comprehensive feedback` |
| 702 | `        feedback_generator = FeedbackGenerator()` |
| 703 | `` |
| 704 | `        # Extract code submissions from conversation history` |
| 705 | `        code_submissions = []` |
| 706 | `        if interview.conversation_history:` |
| 707 | `            for msg in interview.conversation_history:` |
| 708 | `                if msg.get("metadata", {}).get("type") == "code_review":` |
| 709 | `                    code_submissions.append({` |
| 710 | `                        "code": msg.get("metadata", {}).get("code", ""),` |
| 711 | `                        "code_quality": msg.get("metadata", {}).get("code_quality", {}),` |
| 712 | `                        "execution_result": msg.get("metadata", {}).get("execution_result", {}),` |
| 713 | `                    })` |
| 714 | `` |
| 715 | `        feedback = await feedback_generator.generate_feedback(` |
| 716 | `            conversation_history=interview.conversation_history or [],` |
| 717 | `            resume_context=interview.resume_context,` |
| 718 | `            code_submissions=code_submissions,` |
| 719 | `            topics_covered=interview.feedback.get(` |
| 720 | `                "topics_covered", []) if interview.feedback else [],` |
| 721 | `        )` |
| 722 | `` |
| 723 | `        # Update interview with comprehensive feedback` |
| 724 | `        interview.feedback = feedback.model_dump()` |
| 725 | `        await db.commit()` |
| 726 | `` |
| 727 | `        return feedback.model_dump()` |
| 728 | `` |
| 729 | `    except Exception as e:` |
| 730 | `        logger.error(f"Failed to generate feedback: {e}", exc_info=True)` |
| 731 | `        raise HTTPException(` |
| 732 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 733 | `            detail="Failed to generate feedback",` |
| 734 | `        )` |
| 735 | `` |
| 736 | `` |
| 737 | `@router.get("/{interview_id}/report", response_model=InterviewReportEnvelope)` |
| 738 | `async def get_interview_report(` |
| 739 | `    interview_id: int,` |
| 740 | `    user: User = Depends(get_current_user),` |
| 741 | `    db: AsyncSession = Depends(get_db),` |
| 742 | `):` |
| 743 | `    """Get the stored Interview Intelligence Report and its generation status."""` |
| 744 | `    result = await db.execute(` |
| 745 | `        select(Interview).where(` |
| 746 | `            Interview.id == interview_id, Interview.user_id == user.id` |
| 747 | `        )` |
| 748 | `    )` |
| 749 | `    interview = result.scalar_one_or_none()` |
| 750 | `` |
| 751 | `    if not interview:` |
| 752 | `        raise HTTPException(` |
| 753 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 754 | `            detail="Interview not found",` |
| 755 | `        )` |
| 756 | `` |
| 757 | `    if interview.status != "completed":` |
| 758 | `        raise HTTPException(` |
| 759 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 760 | `            detail="The intelligence report is available after the interview is completed",` |
| 761 | `        )` |
| 762 | `` |
| 763 | `    if _recover_stale_report(interview):` |
| 764 | `        await db.commit()` |
| 765 | `` |
| 766 | `    return _report_envelope(interview)` |
| 767 | `` |
| 768 | `` |
| 769 | `@router.post(` |
| 770 | `    "/{interview_id}/report/generate",` |
| 771 | `    response_model=InterviewReportEnvelope,` |
| 772 | `    status_code=status.HTTP_202_ACCEPTED,` |
| 773 | `)` |
| 774 | `async def generate_interview_report(` |
| 775 | `    interview_id: int,` |
| 776 | `    background_tasks: BackgroundTasks,` |
| 777 | `    force: bool = Query(` |
| 778 | `        default=False,` |
| 779 | `        description="Regenerate an existing report from the stored evidence.",` |
| 780 | `    ),` |
| 781 | `    user: User = Depends(get_current_user),` |
| 782 | `    db: AsyncSession = Depends(get_db),` |
| 783 | `):` |
| 784 | `    """Start background generation of the Interview Intelligence Report.` |
| 785 | `` |
| 786 | `    Generation is idempotent: repeated requests return the current status, and` |
| 787 | `    a row lock prevents two workers from claiming the same interview.` |
| 788 | `    """` |
| 789 | `    result = await db.execute(` |
| 790 | `        select(Interview)` |
| 791 | `        .where(Interview.id == interview_id, Interview.user_id == user.id)` |
| 792 | `        .with_for_update()` |
| 793 | `    )` |
| 794 | `    interview = result.scalar_one_or_none()` |
| 795 | `` |
| 796 | `    if not interview:` |
| 797 | `        raise HTTPException(` |
| 798 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 799 | `            detail="Interview not found",` |
| 800 | `        )` |
| 801 | `` |
| 802 | `    if interview.status != "completed":` |
| 803 | `        raise HTTPException(` |
| 804 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 805 | `            detail="The intelligence report is available after the interview is completed",` |
| 806 | `        )` |
| 807 | `` |
| 808 | `    _recover_stale_report(interview)` |
| 809 | `` |
| 810 | `    if interview.report_status == "ready" and not force:` |
| 811 | `        return _report_envelope(interview)` |
| 812 | `` |
| 813 | `    if interview.report_status == "insufficient_data" and not force:` |
| 814 | `        return _report_envelope(interview)` |
| 815 | `` |
| 816 | `    if interview.report_status == "generating":` |
| 817 | `        return _report_envelope(interview)` |
| 818 | `` |
| 819 | `    interview.report_status = "generating"` |
| 820 | `    interview.report_started_at = _utcnow()` |
| 821 | `    interview.report_generated_at = None` |
| 822 | `    interview.report_error = None` |
| 823 | `    interview.intelligence_report = None` |
| 824 | `    await db.commit()` |
| 825 | `` |
| 826 | `    background_tasks.add_task(_generate_report_background, interview_id)` |
| 827 | `` |
| 828 | `    return InterviewReportEnvelope(` |
| 829 | `        status="generating",` |
| 830 | `        message=(` |
| 831 | `            "The report is being built from your interview evidence. "` |
| 832 | `            "It will be saved automatically when it is ready."` |
| 833 | `        ),` |
| 834 | `    )` |
| 835 | `` |
| 836 | `` |
| 837 | `@router.get("/analytics/user")` |
| 838 | `async def get_user_analytics(` |
| 839 | `    user: User = Depends(get_current_user),` |
| 840 | `    db: AsyncSession = Depends(get_db),` |
| 841 | `):` |
| 842 | `    """Get analytics for the current user."""` |
| 843 | `    try:` |
| 844 | `        analytics_service = InterviewAnalytics()` |
| 845 | `        analytics = await analytics_service.get_user_analytics(user.id, db)` |
| 846 | `        return analytics` |
| 847 | `    except Exception as e:` |
| 848 | `        logger.error(f"Failed to get user analytics: {e}", exc_info=True)` |
| 849 | `        raise HTTPException(` |
| 850 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 851 | `            detail="Failed to get analytics",` |
| 852 | `        )` |
| 853 | `` |
| 854 | `` |
| 855 | `@router.get("/analytics/skills/progression")` |
| 856 | `async def get_skill_progression(` |
| 857 | `    user: User = Depends(get_current_user),` |
| 858 | `    db: AsyncSession = Depends(get_db),` |
| 859 | `):` |
| 860 | `    """Get skill progression over time for charts."""` |
| 861 | `    try:` |
| 862 | `        analytics_service = InterviewAnalytics()` |
| 863 | `        progression = await analytics_service.get_skill_progression(user.id, db)` |
| 864 | `        return progression` |
| 865 | `    except Exception as e:` |
| 866 | `        logger.error(f"Failed to get skill progression: {e}", exc_info=True)` |
| 867 | `        raise HTTPException(` |
| 868 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 869 | `            detail="Failed to get skill progression",` |
| 870 | `        )` |
| 871 | `` |
| 872 | `` |
| 873 | `@router.get("/analytics/skills/averages")` |
| 874 | `async def get_skill_averages(` |
| 875 | `    user: User = Depends(get_current_user),` |
| 876 | `    db: AsyncSession = Depends(get_db),` |
| 877 | `):` |
| 878 | `    """Get average skill scores across all completed interviews."""` |
| 879 | `    try:` |
| 880 | `        analytics_service = InterviewAnalytics()` |
| 881 | `        averages = await analytics_service.get_skill_averages(user.id, db)` |
| 882 | `        return averages` |
| 883 | `    except Exception as e:` |
| 884 | `        logger.error(f"Failed to get skill averages: {e}", exc_info=True)` |
| 885 | `        raise HTTPException(` |
| 886 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 887 | `            detail="Failed to get skill averages",` |
| 888 | `        )` |
| 889 | `` |
| 890 | `` |
| 891 | `@router.get("/analytics/skills/compare")` |
| 892 | `async def compare_interview_skills(` |
| 893 | `    interview_ids: str = Query(...,` |
| 894 | `                               description="Comma-separated list of interview IDs"),` |
| 895 | `    user: User = Depends(get_current_user),` |
| 896 | `    db: AsyncSession = Depends(get_db),` |
| 897 | `):` |
| 898 | `    """Compare skills across multiple interviews."""` |
| 899 | `    try:` |
| 900 | `        # Parse comma-separated interview IDs` |
| 901 | `        interview_id_list = [int(id.strip()) for id in interview_ids.split(` |
| 902 | `            ",") if id.strip().isdigit()]` |
| 903 | `` |
| 904 | `        if not interview_id_list:` |
| 905 | `            raise HTTPException(` |
| 906 | `                status_code=status.HTTP_400_BAD_REQUEST,` |
| 907 | `                detail="Please provide valid interview IDs (comma-separated)",` |
| 908 | `            )` |
| 909 | `` |
| 910 | `        # Verify all interviews belong to user` |
| 911 | `        result = await db.execute(` |
| 912 | `            select(Interview).where(` |
| 913 | `                Interview.id.in_(interview_id_list),` |
| 914 | `                Interview.user_id == user.id` |
| 915 | `            )` |
| 916 | `        )` |
| 917 | `        interviews = result.scalars().all()` |
| 918 | `` |
| 919 | `        if len(interviews) != len(interview_id_list):` |
| 920 | `            raise HTTPException(` |
| 921 | `                status_code=status.HTTP_404_NOT_FOUND,` |
| 922 | `                detail="One or more interviews not found",` |
| 923 | `            )` |
| 924 | `` |
| 925 | `        analytics_service = InterviewAnalytics()` |
| 926 | `        comparison = await analytics_service.get_skill_comparison(interview_id_list, db)` |
| 927 | `` |
| 928 | `        # Add interview metadata` |
| 929 | `        return {` |
| 930 | `            "comparison": comparison,` |
| 931 | `            "interviews": [` |
| 932 | `                {` |
| 933 | `                    "id": i.id,` |
| 934 | `                    "title": i.title,` |
| 935 | `                    "completed_at": i.completed_at.isoformat() if i.completed_at else None,` |
| 936 | `                }` |
| 937 | `                for i in interviews` |
| 938 | `            ]` |
| 939 | `        }` |
| 940 | `    except HTTPException:` |
| 941 | `        raise` |
| 942 | `    except Exception as e:` |
| 943 | `        logger.error(f"Failed to compare interview skills: {e}", exc_info=True)` |
| 944 | `        raise HTTPException(` |
| 945 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 946 | `            detail="Failed to compare interview skills",` |
| 947 | `        )` |
| 948 | `` |
| 949 | `` |
| 950 | `@router.get("/{interview_id}/skills")` |
| 951 | `async def get_interview_skill_breakdown(` |
| 952 | `    interview_id: int,` |
| 953 | `    user: User = Depends(get_current_user),` |
| 954 | `    db: AsyncSession = Depends(get_db),` |
| 955 | `):` |
| 956 | `    """Get detailed skill breakdown for a specific interview."""` |
| 957 | `    result = await db.execute(` |
| 958 | `        select(Interview).where(` |
| 959 | `            Interview.id == interview_id,` |
| 960 | `            Interview.user_id == user.id` |
| 961 | `        )` |
| 962 | `    )` |
| 963 | `    interview = result.scalar_one_or_none()` |
| 964 | `` |
| 965 | `    if not interview:` |
| 966 | `        raise HTTPException(` |
| 967 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 968 | `            detail="Interview not found",` |
| 969 | `        )` |
| 970 | `` |
| 971 | `    try:` |
| 972 | `        analytics_service = InterviewAnalytics()` |
| 973 | `        breakdown = await analytics_service.get_skill_breakdown(interview_id, db)` |
| 974 | `` |
| 975 | `        return {` |
| 976 | `            "interview_id": interview.id,` |
| 977 | `            "interview_title": interview.title,` |
| 978 | `            "completed_at": interview.completed_at.isoformat() if interview.completed_at else None,` |
| 979 | `            "skill_breakdown": breakdown,` |
| 980 | `        }` |
| 981 | `    except Exception as e:` |
| 982 | `        logger.error(f"Failed to get skill breakdown: {e}", exc_info=True)` |
| 983 | `        raise HTTPException(` |
| 984 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 985 | `            detail="Failed to get skill breakdown",` |
| 986 | `        )` |
| 987 | `` |
| 988 | `` |
| 989 | `@router.get("/{interview_id}/insights")` |
| 990 | `async def get_interview_insights(` |
| 991 | `    interview_id: int,` |
| 992 | `    user: User = Depends(get_current_user),` |
| 993 | `    db: AsyncSession = Depends(get_db),` |
| 994 | `):` |
| 995 | `    """Get detailed insights for a specific interview."""` |
| 996 | `    result = await db.execute(` |
| 997 | `        select(Interview).where(` |
| 998 | `            Interview.id == interview_id, Interview.user_id == user.id` |
| 999 | `        )` |
| 1000 | `    )` |
| 1001 | `    interview = result.scalar_one_or_none()` |
| 1002 | `` |
| 1003 | `    if not interview:` |
| 1004 | `        raise HTTPException(` |
| 1005 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 1006 | `            detail="Interview not found",` |
| 1007 | `        )` |
| 1008 | `` |
| 1009 | `    try:` |
| 1010 | `        analytics_service = InterviewAnalytics()` |
| 1011 | `        insights = await analytics_service.get_interview_insights(interview_id, db)` |
| 1012 | `        return insights` |
| 1013 | `    except Exception as e:` |
| 1014 | `        logger.error(f"Failed to get interview insights: {e}", exc_info=True)` |
| 1015 | `        raise HTTPException(` |
| 1016 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 1017 | `            detail="Failed to get insights",` |
| 1018 | `        )` |
| 1019 | `` |
| 1020 | `` |
| 1021 | `@router.delete("/{interview_id}", status_code=status.HTTP_204_NO_CONTENT)` |
| 1022 | `async def delete_interview(` |
| 1023 | `    interview_id: int,` |
| 1024 | `    user: User = Depends(get_current_user),` |
| 1025 | `    db: AsyncSession = Depends(get_db),` |
| 1026 | `):` |
| 1027 | `    """Delete an interview and clean up associated resources."""` |
| 1028 | `    # Find the interview` |
| 1029 | `    result = await db.execute(` |
| 1030 | `        select(Interview).where(` |
| 1031 | `            Interview.id == interview_id,` |
| 1032 | `            Interview.user_id == user.id` |
| 1033 | `        )` |
| 1034 | `    )` |
| 1035 | `    interview = result.scalar_one_or_none()` |
| 1036 | `` |
| 1037 | `    if not interview:` |
| 1038 | `        raise HTTPException(` |
| 1039 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 1040 | `            detail="Interview not found",` |
| 1041 | `        )` |
| 1042 | `` |
| 1043 | `    try:` |
| 1044 | `        # Delete associated LiveKit room if it exists` |
| 1045 | `        room_name = f"interview-{interview_id}"` |
| 1046 | `        try:` |
| 1047 | `            livekit_service = LiveKitService()` |
| 1048 | `            await livekit_service.delete_room(room_name)` |
| 1049 | `            logger.info(f"Deleted LiveKit room: {room_name}")` |
| 1050 | `        except Exception as e:` |
| 1051 | `            # Don't fail if room doesn't exist or can't be deleted` |
| 1052 | `            logger.warning(f"Could not delete LiveKit room {room_name}: {e}")` |
| 1053 | `` |
| 1054 | `        # Delete the interview from database` |
| 1055 | `        await db.delete(interview)` |
| 1056 | `        await db.commit()` |
| 1057 | `` |
| 1058 | `        logger.info(f"Deleted interview {interview_id} for user {user.id}")` |
| 1059 | `        return Response(status_code=status.HTTP_204_NO_CONTENT)` |
| 1060 | `` |
| 1061 | `    except Exception as e:` |
| 1062 | `        logger.error(` |
| 1063 | `            f"Failed to delete interview {interview_id}: {e}", exc_info=True)` |
| 1064 | `        await db.rollback()` |
| 1065 | `        raise HTTPException(` |
| 1066 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 1067 | `            detail="Failed to delete interview",` |
| 1068 | `        )` |
| 1069 | `` |
| 1070 | `` |
| 1071 | `def _interview_to_response(interview: Interview, state: dict \| None = None) -&gt; InterviewResponse:` |
| 1072 | `    """Convert Interview model to InterviewResponse schema.` |
| 1073 | `` |
| 1074 | `    Args:` |
| 1075 | `        interview: Interview model` |
| 1076 | `        state: Optional InterviewState dict to extract sandbox from` |
| 1077 | `    """` |
| 1078 | `    # Get current message from last assistant message in conversation_history` |
| 1079 | `    current_message = None` |
| 1080 | `    if interview.conversation_history:` |
| 1081 | `        for msg in reversed(interview.conversation_history):` |
| 1082 | `            if msg.get("role") == "assistant":` |
| 1083 | `                current_message = msg.get("content")` |
| 1084 | `                break` |
| 1085 | `` |
| 1086 | `    # Extract sandbox state if available` |
| 1087 | `    sandbox_state = None` |
| 1088 | `    if state and "sandbox" in state:` |
| 1089 | `        sandbox_state = state["sandbox"]` |
| 1090 | `    elif interview.resume_context and isinstance(interview.resume_context, dict):` |
| 1091 | `        # Fallback: check if sandbox was stored in resume_context (temporary)` |
| 1092 | `        sandbox_state = interview.resume_context.get("_sandbox")` |
| 1093 | `` |
| 1094 | `    return InterviewResponse(` |
| 1095 | `        id=interview.id,` |
| 1096 | `        user_id=interview.user_id,` |
| 1097 | `        resume_id=interview.resume_id,` |
| 1098 | `        title=interview.title,` |
| 1099 | `        status=interview.status,` |
| 1100 | `        conversation_history=interview.conversation_history,` |
| 1101 | `        resume_context=interview.resume_context,` |
| 1102 | `        job_description=interview.job_description,` |
| 1103 | `        question_style=getattr(interview, "question_style", "mixed") or "mixed",` |
| 1104 | `        duration_minutes=(` |
| 1105 | `            getattr(interview, "duration_minutes", None)` |
| 1106 | `            or settings.INTERVIEW_DURATION_MINUTES` |
| 1107 | `        ),` |
| 1108 | `        feedback=interview.feedback,` |
| 1109 | `        report_status=getattr(interview, "report_status", "not_generated") or "not_generated",` |
| 1110 | `        report_generated_at=(` |
| 1111 | `            interview.report_generated_at.isoformat()` |
| 1112 | `            if getattr(interview, "report_generated_at", None) else None` |
| 1113 | `        ),` |
| 1114 | `        turn_count=interview.turn_count,` |
| 1115 | `        current_message=current_message,` |
| 1116 | `        sandbox=sandbox_state,` |
| 1117 | `        started_at=interview.started_at.isoformat() if interview.started_at else None,` |
| 1118 | `        completed_at=interview.completed_at.isoformat() if interview.completed_at else None,` |
| 1119 | `        created_at=interview.created_at.isoformat(),` |
| 1120 | `        updated_at=interview.updated_at.isoformat(),` |
| 1121 | `    )` |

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
