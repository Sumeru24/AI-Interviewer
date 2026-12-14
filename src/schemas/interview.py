"""Interview-related Pydantic schemas."""

from typing import Literal, Optional
from datetime import datetime
from pydantic import BaseModel, Field

QuestionStyle = Literal["mixed", "technical", "behavioral"]
InterviewDuration = Literal[10, 20, 45]


class InterviewCreate(BaseModel):
    """Schema for creating a new interview."""

    resume_id: Optional[int] = Field(
        None, description="Resume ID to base interview on")
    title: str = Field(..., description="Interview title")
    job_description: Optional[str] = Field(
        None, description="Job description/requirements for the position"
    )
    question_style: QuestionStyle = Field(
        default="mixed",
        description="Question style: mixed (technical + behavioral), technical, or behavioral",
    )
    duration_minutes: InterviewDuration = Field(
        default=45,
        description="Interview duration in minutes: 10, 20, or 45",
    )


class InterviewResponse(BaseModel):
    """Schema for interview response."""

    id: int
    user_id: int
    resume_id: Optional[int]
    title: str
    status: str
    conversation_history: Optional[list[dict]] = None
    resume_context: Optional[dict] = None
    job_description: Optional[str] = None
    question_style: QuestionStyle = "mixed"
    duration_minutes: int = 45
    feedback: Optional[dict] = None
    report_status: str = "not_generated"
    report_generated_at: Optional[str] = None
    turn_count: int
    current_message: Optional[str] = Field(
        None, description="Current AI message to display")
    sandbox: Optional[dict] = Field(
        None, description="Sandbox state including initial_code, exercise_description, etc.")
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


class InterviewStart(BaseModel):
    """Schema for starting an interview."""

    interview_id: int


class InterviewRespond(BaseModel):
    """Schema for submitting a response to the interview."""

    interview_id: int
    message: str = Field(..., description="User's response message")


class InterviewComplete(BaseModel):
    """Schema for completing an interview."""

    interview_id: int


class InterviewSubmitCode(BaseModel):
    """Schema for submitting code during an interview."""

    interview_id: int
    code: str = Field(..., description="Code to execute and review")
    language: str = Field(
        default="python", description="Programming language (python, javascript)"
    )
