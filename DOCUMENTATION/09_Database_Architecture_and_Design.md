# 9. Database Architecture and Design

## Database Technology

PostgreSQL 16 is used in Docker Compose. SQLAlchemy 2 asynchronous ORM maps models and Alembic migrations manage schema changes.

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ AUTH_SESSIONS : has
    USERS ||--o{ RESUMES : uploads
    USERS ||--o{ INTERVIEWS : owns
    RESUMES ||--o{ INTERVIEWS : can_link

    USERS {
        int id PK
        string email UK
        string hashed_password
        string full_name
        string avatar_url
        string google_id UK
        string auth_provider
        bool is_active
        bool is_verified
        datetime last_login_at
        datetime created_at
        datetime updated_at
    }
    AUTH_SESSIONS {
        string id PK
        int user_id FK
        string refresh_token_hash UK
        datetime expires_at
        datetime created_at
        datetime last_used_at
        datetime revoked_at
    }
    RESUMES {
        int id PK
        int user_id FK
        string file_name
        string file_path
        int file_size
        string file_type
        json extracted_data
        string analysis_status
        text analysis_error
        datetime created_at
        datetime updated_at
    }
    INTERVIEWS {
        int id PK
        int user_id FK
        int resume_id FK
        string title
        string status
        json conversation_history
        json resume_context
        text job_description
        string question_style
        int duration_minutes
        json feedback
        json intelligence_report
        string report_status
        datetime report_started_at
        datetime report_generated_at
        text report_error
        int turn_count
        datetime started_at
        datetime completed_at
        datetime created_at
        datetime updated_at
    }
```

## Table Details

### users

Stores local or Google identity. Email and Google ID are unique. Password accounts store `hashed_password`; Google-only accounts may not. Relationships are cascade-deleted for resumes, interviews, and auth sessions.

### auth_sessions

A refresh-token session with server-side expiry and revocation. The refresh token itself is not stored: `refresh_token_hash` is SHA-256 hashed.

### resumes

Stores uploaded file metadata and extracted JSON. `analysis_status` tracks pending, processing, completed, or failed. An interview may refer to a completed resume.

### interviews

Stores interview lifecycle fields, transcript history, selected resume context, job description, question style, duration, feedback, and report status/data. It is the main aggregate for the candidate interview.

## Migration Files

Alembic migrations in `alembic/versions/` cover the evolving interview model and authentication/report additions. The repository includes migrations for:

- Google authentication fields
- interview duration
- job description
- question style
- intelligence report fields
- a general interview model update

## Transaction and Ownership Rules

- API routes include `user_id` in queries for user-owned resources.
- Resume creation requires ownership by the current user.
- Interview creation verifies the resume belongs to the user and was analyzed.
- A user cannot fetch or mutate another user's interview/resume with route queries.

## JSON Fields

JSON is used for flexible nested state. PostgreSQL JSON columns are not modeled as separate normalized entities for transcript turns, evidence reports, or feedback. This is simple for evolving AI payloads but makes relational querying of nested history/report fields less direct.
