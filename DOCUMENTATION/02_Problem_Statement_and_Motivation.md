# 2. Problem Statement and Motivation

## Problem Statement

Students and job candidates often practice interviews through static question lists or text-only tools. These tools do not consistently provide:

- realistic spoken interaction;
- interview context based on a candidate resume;
- adaptive follow-up questions;
- live coding practice;
- persistent interview history;
- structured evidence-based feedback.

## Motivation

InterviewAI was developed to bring these capabilities into one application. The project uses voice for realism, resume/job context for relevance, LangGraph for controlled flow, and code execution for practical technical assessment.

## Constraints Addressed

| Constraint | Implementation Approach |
|---|---|
| Candidate identity | Cookie/refresh-session authentication and ownership checks |
| Interview state | PostgreSQL plus LangGraph state/checkpoints |
| Real-time communication | LiveKit rooms and LiveKit agent session |
| Structured AI output | Pydantic schemas and Instructor |
| Resume-specific context | PDF parsing and JSON resume context |
| Code isolation | Docker container execution |
| Reporting | Evidence-ledger generation and structured report schemas |

## Scope of the Problem

This project does not replace every real interview environment. It is a practice platform for technical and behavioral interview preparation. It may contain AI inaccuracies and should not be considered a certified hiring or performance decision tool.
