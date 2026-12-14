# File: `src/api/v1/endpoints/resumes.py`

## 1. File Path

- Repository path: `src/api/v1/endpoints/resumes.py`
- Source file line count: 209

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `from pathlib import Path` |
| 5 | `from typing import Annotated` |
| 6 | `from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    UploadFile,
    File,
)` |
| 14 | `from fastapi.responses import Response` |
| 15 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 16 | `from sqlalchemy import select` |
| 18 | `from src.core.database import get_db` |
| 19 | `from src.core.config import settings` |
| 20 | `from src.models.user import User` |
| 21 | `from src.models.resume import Resume` |
| 22 | `from src.schemas.resume import ResumeUpload, ResumeResponse` |
| 23 | `from src.services.data.resume_parser import ResumeParser` |
| 24 | `from src.api.v1.dependencies import get_current_user` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 31 | Async function | `upload_resume` |
| 92 | Async function | `list_resumes` |
| 121 | Async function | `get_resume` |
| 152 | Async function | `delete_resume` |
| 184 | Async function | `analyze_resume_background` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Resume upload and analysis endpoints."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `from pathlib import Path` |
| 5 | `from typing import Annotated` |
| 6 | `from fastapi import (` |
| 7 | `    APIRouter,` |
| 8 | `    Depends,` |
| 9 | `    HTTPException,` |
| 10 | `    status,` |
| 11 | `    UploadFile,` |
| 12 | `    File,` |
| 13 | `)` |
| 14 | `from fastapi.responses import Response` |
| 15 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 16 | `from sqlalchemy import select` |
| 17 | `` |
| 18 | `from src.core.database import get_db` |
| 19 | `from src.core.config import settings` |
| 20 | `from src.models.user import User` |
| 21 | `from src.models.resume import Resume` |
| 22 | `from src.schemas.resume import ResumeUpload, ResumeResponse` |
| 23 | `from src.services.data.resume_parser import ResumeParser` |
| 24 | `from src.api.v1.dependencies import get_current_user` |
| 25 | `` |
| 26 | `logger = logging.getLogger(__name__)` |
| 27 | `router = APIRouter()` |
| 28 | `` |
| 29 | `` |
| 30 | `@router.post("/upload", response_model=ResumeUpload, status_code=status.HTTP_201_CREATED)` |
| 31 | `async def upload_resume(` |
| 32 | `    file: Annotated[UploadFile, File(...)],` |
| 33 | `    user: User = Depends(get_current_user),` |
| 34 | `    db: AsyncSession = Depends(get_db),` |
| 35 | `):` |
| 36 | `    """Upload a resume file (PDF only)."""` |
| 37 | `    # Validate file type` |
| 38 | `    if file.content_type != "application/pdf":` |
| 39 | `        raise HTTPException(` |
| 40 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 41 | `            detail="Invalid file type. Only PDF files are supported.",` |
| 42 | `        )` |
| 43 | `` |
| 44 | `    # Validate file size` |
| 45 | `    file_content = await file.read()` |
| 46 | `    if len(file_content) &gt; settings.MAX_UPLOAD_SIZE:` |
| 47 | `        raise HTTPException(` |
| 48 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 49 | `            detail=f"File size exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE} bytes",` |
| 50 | `        )` |
| 51 | `` |
| 52 | `    # Create upload directory if it doesn't exist` |
| 53 | `    upload_dir = Path(settings.UPLOAD_DIR)` |
| 54 | `    upload_dir.mkdir(parents=True, exist_ok=True)` |
| 55 | `` |
| 56 | `    # Save file` |
| 57 | `    file_name = f"{user.id}_{file.filename}"` |
| 58 | `    file_path = upload_dir / file_name` |
| 59 | `` |
| 60 | `    with open(file_path, "wb") as f:` |
| 61 | `        f.write(file_content)` |
| 62 | `` |
| 63 | `    # Create resume record` |
| 64 | `    resume = Resume(` |
| 65 | `        user_id=user.id,` |
| 66 | `        file_name=file.filename,` |
| 67 | `        file_path=str(file_path),` |
| 68 | `        file_size=len(file_content),` |
| 69 | `        file_type="pdf",` |
| 70 | `        analysis_status="pending",` |
| 71 | `    )` |
| 72 | `` |
| 73 | `    db.add(resume)` |
| 74 | `    await db.commit()` |
| 75 | `    await db.refresh(resume)` |
| 76 | `` |
| 77 | `    # Start async analysis (fire and forget for now)` |
| 78 | `    # In production, use a task queue like Celery` |
| 79 | `    try:` |
| 80 | `        await analyze_resume_background(resume.id, db)` |
| 81 | `    except Exception as e:` |
| 82 | `        logger.error(f"Error starting resume analysis: {e}", exc_info=True)` |
| 83 | `` |
| 84 | `    return ResumeUpload(` |
| 85 | `        resume_id=resume.id,` |
| 86 | `        file_name=resume.file_name,` |
| 87 | `        message="Resume uploaded successfully. Analysis in progress.",` |
| 88 | `    )` |
| 89 | `` |
| 90 | `` |
| 91 | `@router.get("", response_model=list[ResumeResponse])` |
| 92 | `async def list_resumes(` |
| 93 | `    user: User = Depends(get_current_user),` |
| 94 | `    db: AsyncSession = Depends(get_db),` |
| 95 | `):` |
| 96 | `    """List all resumes for the current user."""` |
| 97 | `    result = await db.execute(` |
| 98 | `        select(Resume).where(Resume.user_id == user.id).order_by(` |
| 99 | `            Resume.created_at.desc()` |
| 100 | `        )` |
| 101 | `    )` |
| 102 | `    resumes = result.scalars().all()` |
| 103 | `` |
| 104 | `    return [` |
| 105 | `        ResumeResponse(` |
| 106 | `            id=resume.id,` |
| 107 | `            user_id=resume.user_id,` |
| 108 | `            file_name=resume.file_name,` |
| 109 | `            file_size=resume.file_size,` |
| 110 | `            file_type=resume.file_type,` |
| 111 | `            analysis_status=resume.analysis_status,` |
| 112 | `            extracted_data=resume.extracted_data,` |
| 113 | `            created_at=resume.created_at.isoformat(),` |
| 114 | `            updated_at=resume.updated_at.isoformat(),` |
| 115 | `        )` |
| 116 | `        for resume in resumes` |
| 117 | `    ]` |
| 118 | `` |
| 119 | `` |
| 120 | `@router.get("/{resume_id}", response_model=ResumeResponse)` |
| 121 | `async def get_resume(` |
| 122 | `    resume_id: int,` |
| 123 | `    user: User = Depends(get_current_user),` |
| 124 | `    db: AsyncSession = Depends(get_db),` |
| 125 | `):` |
| 126 | `    """Get a specific resume by ID."""` |
| 127 | `    result = await db.execute(` |
| 128 | `        select(Resume).where(Resume.id == resume_id, Resume.user_id == user.id)` |
| 129 | `    )` |
| 130 | `    resume = result.scalar_one_or_none()` |
| 131 | `` |
| 132 | `    if not resume:` |
| 133 | `        raise HTTPException(` |
| 134 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 135 | `            detail="Resume not found",` |
| 136 | `        )` |
| 137 | `` |
| 138 | `    return ResumeResponse(` |
| 139 | `        id=resume.id,` |
| 140 | `        user_id=resume.user_id,` |
| 141 | `        file_name=resume.file_name,` |
| 142 | `        file_size=resume.file_size,` |
| 143 | `        file_type=resume.file_type,` |
| 144 | `        analysis_status=resume.analysis_status,` |
| 145 | `        extracted_data=resume.extracted_data,` |
| 146 | `        created_at=resume.created_at.isoformat(),` |
| 147 | `        updated_at=resume.updated_at.isoformat(),` |
| 148 | `    )` |
| 149 | `` |
| 150 | `` |
| 151 | `@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)` |
| 152 | `async def delete_resume(` |
| 153 | `    resume_id: int,` |
| 154 | `    user: User = Depends(get_current_user),` |
| 155 | `    db: AsyncSession = Depends(get_db),` |
| 156 | `):` |
| 157 | `    """Delete a resume by ID."""` |
| 158 | `    result = await db.execute(` |
| 159 | `        select(Resume).where(Resume.id == resume_id, Resume.user_id == user.id)` |
| 160 | `    )` |
| 161 | `    resume = result.scalar_one_or_none()` |
| 162 | `` |
| 163 | `    if not resume:` |
| 164 | `        raise HTTPException(` |
| 165 | `            status_code=status.HTTP_404_NOT_FOUND,` |
| 166 | `            detail="Resume not found",` |
| 167 | `        )` |
| 168 | `` |
| 169 | `    # Delete the file from disk if it exists` |
| 170 | `    file_path = Path(resume.file_path)` |
| 171 | `    if file_path.exists():` |
| 172 | `        try:` |
| 173 | `            file_path.unlink()` |
| 174 | `        except Exception as e:` |
| 175 | `            logger.warning(f"Failed to delete resume file {file_path}: {e}")` |
| 176 | `` |
| 177 | `    # Delete the database record` |
| 178 | `    await db.delete(resume)` |
| 179 | `    await db.commit()` |
| 180 | `` |
| 181 | `    return Response(status_code=status.HTTP_204_NO_CONTENT)` |
| 182 | `` |
| 183 | `` |
| 184 | `async def analyze_resume_background(resume_id: int, db: AsyncSession):` |
| 185 | `    """Background task to analyze resume directly from file."""` |
| 186 | `    result = await db.execute(select(Resume).where(Resume.id == resume_id))` |
| 187 | `    resume = result.scalar_one_or_none()` |
| 188 | `` |
| 189 | `    if not resume:` |
| 190 | `        return` |
| 191 | `` |
| 192 | `    try:` |
| 193 | `        # Update status to processing` |
| 194 | `        resume.analysis_status = "processing"` |
| 195 | `        await db.commit()` |
| 196 | `` |
| 197 | `        # Parse and analyze directly (one step)` |
| 198 | `        parser = ResumeParser()` |
| 199 | `        analysis = await parser.parse_and_analyze(resume.file_path, resume.file_type)` |
| 200 | `` |
| 201 | `        resume.extracted_data = analysis.model_dump()` |
| 202 | `        resume.analysis_status = "completed"` |
| 203 | `        await db.commit()` |
| 204 | `` |
| 205 | `    except Exception as e:` |
| 206 | `        resume.analysis_status = "failed"` |
| 207 | `        resume.analysis_error = str(e)` |
| 208 | `        await db.commit()` |
| 209 | `        raise` |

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
