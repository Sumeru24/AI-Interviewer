"""Service for analyzing user responses during interviews."""

from typing import Literal, Optional
import instructor
from pydantic import BaseModel, Field

from src.core.ai_client import create_ai_client
from src.core.config import settings


class AnswerQuality(BaseModel):
    """Schema for answer quality analysis."""

    quality_score: float = Field(
        ..., ge=0.0, le=1.0, description="Overall quality score (0-1)"
    )
    depth_score: float = Field(
        ..., ge=0.0, le=1.0, description="Answer depth/detail score (0-1)"
    )
    relevance_score: float = Field(
        ..., ge=0.0, le=1.0, description="Relevance to question score (0-1)"
    )
    completeness_score: float = Field(
        ..., ge=0.0, le=1.0, description="Completeness score (0-1)"
    )
    answer_status: Literal[
        "correct", "partially_correct", "incorrect", "open_ended", "no_answer"
    ] = Field(
        ...,
        description=(
            "Whether the answer is correct, partially correct, incorrect, "
            "open-ended with no single right answer, or the candidate did not answer."
        ),
    )
    model_answer: str = Field(
        default="",
        description="Short correct answer or key points expected for this question",
    )
    explanation: str = Field(
        default="",
        description="Brief explanation of why the answer is right or wrong",
    )
    spoken_feedback: str = Field(
        default="",
        description=(
            "1-2 short conversational sentences the interviewer should say about "
            "the answer. Must include the correct answer and explanation when the "
            "answer is wrong or missing. Never ask a question."
        ),
    )
    topics_mentioned: list[str] = Field(
        default_factory=list, description="Topics/skills mentioned in the answer"
    )
    needs_followup: bool = Field(
        ..., description="Whether a follow-up question is needed"
    )
    feedback: str = Field(
        ..., description="Brief feedback on the answer quality"
    )


class ResponseAnalyzer:
    """Service for analyzing interview responses."""

    def __init__(self):
        self._openai_client = None

    def _get_openai_client(self):
        if self._openai_client is None:
            client = create_ai_client()
            self._openai_client = instructor.patch(client)
        return self._openai_client

    async def analyze_answer(
        self,
        question: str,
        answer: str,
        context: Optional[dict] = None,
        reference_answer: Optional[str] = None,
        question_style: Optional[str] = None,
    ) -> AnswerQuality:
        """
        Analyze the quality and correctness of an answer.

        Args:
            question: The question that was asked
            answer: The user's answer
            context: Optional context (resume data, conversation history)
            reference_answer: Optional expected answer/key points for factual questions
            question_style: mixed, technical, or behavioral

        Returns:
            AnswerQuality object with scores, correctness, and spoken feedback
        """
        client = self._get_openai_client()

        context_text = ""
        if context:
            resume_context = context.get("resume_context", {})
            if resume_context:
                context_text = f"""
Resume Context:
- Profile: {resume_context.get('profile', 'N/A')[:200]}
- Experience: {resume_context.get('experience', 'N/A')[:200]}
- Education: {resume_context.get('education', 'N/A')[:200]}
"""

        reference_text = (reference_answer or "").strip()
        style_text = (question_style or "mixed").strip()

        prompt = f"""Analyze this interview answer.

QUESTION:
{question}

REFERENCE ANSWER / KEY POINTS:
{reference_text if reference_text else "Not provided"}

QUESTION STYLE: {style_text}

CANDIDATE ANSWER:
{answer}
{context_text}

Decide the answer_status:
1. "no_answer" if the candidate said they don't know, gave no real answer, or only said something like "skip".
2. "correct", "partially_correct", or "incorrect" if the question has a factual/technical answer, or a reference answer is provided. Judge accuracy against the reference and the question.
3. "open_ended" if this is a behavioral/experience question with no single correct answer.

Then write spoken_feedback as 1-2 short conversational sentences, under 45 words, suitable for text-to-speech:
- correct: confirm it is correct and briefly explain why.
- partially_correct: acknowledge what is right, add the missing key point, and briefly explain.
- incorrect: gently say it is not quite right, give the short correct answer, then a one-sentence explanation.
- no_answer: say it is okay, give the short correct answer, then a one-sentence explanation.
- open_ended: give one specific, constructive comment about the answer. Do NOT call it correct or incorrect.

Rules for spoken_feedback:
- Be honest. Never mark a wrong answer as correct.
- Do not repeat the candidate's full answer.
- Do not ask a question.
- Keep it natural and direct, like a real interviewer speaking.
- If the answer is wrong or missing, the correct answer must appear in spoken_feedback.

Also return the short model_answer, a brief explanation, quality scores, topics mentioned, and whether a follow-up would be useful."""

        try:
            result = await client.chat.completions.create(
                model=settings.GROQ_LLM_MODEL,
                response_model=AnswerQuality,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are an expert interviewer analyzing candidate answers. "
                            "Be accurate and honest about correctness, and give brief, "
                            "spoken-style feedback."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.3,
            )

            return result

        except Exception as e:
            # Return default quality on error
            return AnswerQuality(
                quality_score=0.5,
                depth_score=0.5,
                relevance_score=0.5,
                completeness_score=0.5,
                answer_status="open_ended",
                model_answer="",
                explanation="",
                spoken_feedback="",
                topics_mentioned=[],
                needs_followup=True,
                feedback="Unable to analyze answer quality.",
            )


