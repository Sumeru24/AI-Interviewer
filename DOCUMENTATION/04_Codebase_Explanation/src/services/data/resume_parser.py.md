# File: `src/services/data/resume_parser.py`

## 1. File Path

- Repository path: `src/services/data/resume_parser.py`
- Source file line count: 115

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import asyncio` |
| 4 | `from pathlib import Path` |
| 5 | `from typing import Optional` |
| 6 | `import instructor` |
| 7 | `import pdfplumber` |
| 8 | `from pydantic import BaseModel, Field` |
| 10 | `from src.core.ai_client import create_ai_client` |
| 11 | `from src.core.config import settings` |
| 12 | `from src.schemas.resume import ResumeAnalysis` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 15 | Class | `ResumeParser` |
| 16 | Function | `__init__` |
| 19 | Function | `_get_openai_client` |
| 25 | Async function | `parse_and_analyze` |
| 37 | Async function | `_parse_pdf_direct` |
| 40 | Function | `extract_text` |
| 63 | Async function | `_analyze_text` |
| 66 | Class | `ResumeSections` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for parsing and analyzing resumes using pdfplumber and GPT-4o mini with Instructor."""` |
| 2 | `` |
| 3 | `import asyncio` |
| 4 | `from pathlib import Path` |
| 5 | `from typing import Optional` |
| 6 | `import instructor` |
| 7 | `import pdfplumber` |
| 8 | `from pydantic import BaseModel, Field` |
| 9 | `` |
| 10 | `from src.core.ai_client import create_ai_client` |
| 11 | `from src.core.config import settings` |
| 12 | `from src.schemas.resume import ResumeAnalysis` |
| 13 | `` |
| 14 | `` |
| 15 | `class ResumeParser:` |
| 16 | `    def __init__(self):` |
| 17 | `        self._openai_client = None` |
| 18 | `` |
| 19 | `    def _get_openai_client(self):` |
| 20 | `        if self._openai_client is None:` |
| 21 | `            client = create_ai_client()` |
| 22 | `            self._openai_client = instructor.patch(client)` |
| 23 | `        return self._openai_client` |
| 24 | `` |
| 25 | `    async def parse_and_analyze(self, file_path: str, file_type: str) -&gt; ResumeAnalysis:` |
| 26 | `        path = Path(file_path)` |
| 27 | `        if not path.is_absolute():` |
| 28 | `            path = path.resolve()` |
| 29 | `        if not path.exists():` |
| 30 | `            raise FileNotFoundError(` |
| 31 | `                f"Resume file not found: {file_path} (resolved: {path})")` |
| 32 | `        if file_type != "pdf":` |
| 33 | `            raise ValueError(` |
| 34 | `                f"Unsupported file type: {file_type}. Only PDF is supported.")` |
| 35 | `        return await self._parse_pdf_direct(path)` |
| 36 | `` |
| 37 | `    async def _parse_pdf_direct(self, file_path: Path) -&gt; ResumeAnalysis:` |
| 38 | `        loop = asyncio.get_event_loop()` |
| 39 | `` |
| 40 | `        def extract_text():` |
| 41 | `            text_parts = []` |
| 42 | `            try:` |
| 43 | `                with pdfplumber.open(str(file_path)) as pdf:` |
| 44 | `                    for page in pdf.pages:` |
| 45 | `                        page_text = page.extract_text()` |
| 46 | `                        if page_text:` |
| 47 | `                            text_parts.append(page_text)` |
| 48 | `            except Exception as e:` |
| 49 | `                raise ValueError(` |
| 50 | `                    f"Failed to extract text from PDF: {file_path}") from e` |
| 51 | `            return "\n\n".join(text_parts)` |
| 52 | `` |
| 53 | `        try:` |
| 54 | `            clean_text = await loop.run_in_executor(None, extract_text)` |
| 55 | `            if not clean_text or not clean_text.strip():` |
| 56 | `                raise ValueError(f"No text extracted from PDF: {file_path}")` |
| 57 | `        except Exception as e:` |
| 58 | `            raise ValueError(` |
| 59 | `                f"Failed to extract text from PDF: {file_path}") from e` |
| 60 | `` |
| 61 | `        return await self._analyze_text(clean_text)` |
| 62 | `` |
| 63 | `    async def _analyze_text(self, text: str) -&gt; ResumeAnalysis:` |
| 64 | `        client = self._get_openai_client()` |
| 65 | `` |
| 66 | `        class ResumeSections(BaseModel):` |
| 67 | `            profile: Optional[str] = Field(` |
| 68 | `                None, description="Professional summary, title, objective, or profile information")` |
| 69 | `            experience: Optional[str] = Field(` |
| 70 | `                None, description="All work experience entries with companies, roles, dates, locations, and responsibilities")` |
| 71 | `            education: Optional[str] = Field(` |
| 72 | `                None, description="All education entries with institutions, degrees, dates, locations, and courses")` |
| 73 | `            projects: Optional[str] = Field(` |
| 74 | `                None, description="All project entries with names, descriptions, technologies, and achievements")` |
| 75 | `            hobbies: Optional[str] = Field(` |
| 76 | `                None, description="Hobbies, interests, or additional information")` |
| 77 | `` |
| 78 | `        prompt = f"""Extract the following sections from this resume text as plain text strings.` |
| 79 | `` |
| 80 | `Resume Text:` |
| 81 | `{text}` |
| 82 | `` |
| 83 | `Extract each section as a plain text string. Include ALL information from that section.` |
| 84 | `` |
| 85 | `1. **profile** - Professional summary, title, objective, or profile information (if present)` |
| 86 | `2. **experience** - ALL work experience entries. Include: company names, job titles/roles, dates, locations, and responsibilities` |
| 87 | `3. **education** - ALL education entries. Include: institution names, degrees, fields of study, dates, locations, and courses` |
| 88 | `4. **projects** - ALL project entries. Include: project names, descriptions, technologies used, and achievements` |
| 89 | `5. **hobbies** - Hobbies, interests, or additional sections (if present)` |
| 90 | `` |
| 91 | `Look for sections like: "Expériences professionnelles", "Experience", "Formations", "Education", "Projets personnels", "Projects", "Hobbies", "Interests".` |
| 92 | `` |
| 93 | `Return each section as a plain text string with all relevant information."""` |
| 94 | `` |
| 95 | `        try:` |
| 96 | `            sections_result = await client.chat.completions.create(` |
| 97 | `                model=settings.GROQ_LLM_MODEL,` |
| 98 | `                response_model=ResumeSections,` |
| 99 | `                messages=[` |
| 100 | `                    {"role": "system", "content": "Extract sections from resume text as plain text strings. Include ALL information from each section."},` |
| 101 | `                    {"role": "user", "content": prompt},` |
| 102 | `                ],` |
| 103 | `                temperature=0.1,` |
| 104 | `            )` |
| 105 | `` |
| 106 | `            return ResumeAnalysis(` |
| 107 | `                profile=sections_result.profile.strip() if sections_result.profile else None,` |
| 108 | `                experience=sections_result.experience.strip(` |
| 109 | `                ) if sections_result.experience else None,` |
| 110 | `                education=sections_result.education.strip() if sections_result.education else None,` |
| 111 | `                projects=sections_result.projects.strip() if sections_result.projects else None,` |
| 112 | `                hobbies=sections_result.hobbies.strip() if sections_result.hobbies else None,` |
| 113 | `            )` |
| 114 | `        except Exception:` |
| 115 | `            return ResumeAnalysis()` |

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
