# File: `src/core/logging.py`

## 1. File Path

- Repository path: `src/core/logging.py`
- Source file line count: 64

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `import sys` |
| 5 | `from pathlib import Path` |
| 7 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 10 | Class | `SensitiveQueryFilter` |
| 13 | Function | `filter` |
| 27 | Function | `setup_logging` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Logging configuration."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `import sys` |
| 5 | `from pathlib import Path` |
| 6 | `` |
| 7 | `from src.core.config import settings` |
| 8 | `` |
| 9 | `` |
| 10 | `class SensitiveQueryFilter(logging.Filter):` |
| 11 | `    """Remove OAuth code/state query parameters from access logs."""` |
| 12 | `` |
| 13 | `    def filter(self, record: logging.LogRecord) -&gt; bool:` |
| 14 | `        args = record.args` |
| 15 | `        if record.name == "uvicorn.access" and isinstance(args, tuple) and len(args) &gt; 2:` |
| 16 | `            path = str(args[2])` |
| 17 | `            if "?" in path and (` |
| 18 | `                "/auth/google/callback" in path` |
| 19 | `                or "code=" in path` |
| 20 | `                or "state=" in path` |
| 21 | `            ):` |
| 22 | `                cleaned = path.split("?", 1)[0] + "?&lt;redacted&gt;"` |
| 23 | `                record.args = (*args[:2], cleaned, *args[3:])` |
| 24 | `        return True` |
| 25 | `` |
| 26 | `` |
| 27 | `def setup_logging() -&gt; None:` |
| 28 | `    """Configure application logging."""` |
| 29 | `    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)` |
| 30 | `` |
| 31 | `    # Create logs directory if it doesn't exist` |
| 32 | `    log_dir = Path("logs")` |
| 33 | `    log_dir.mkdir(exist_ok=True)` |
| 34 | `` |
| 35 | `    # Configure logging format` |
| 36 | `    log_format = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"` |
| 37 | `    date_format = "%Y-%m-%d %H:%M:%S"` |
| 38 | `` |
| 39 | `    # Console handler` |
| 40 | `    console_handler = logging.StreamHandler(sys.stdout)` |
| 41 | `    console_handler.setLevel(log_level)` |
| 42 | `    console_handler.setFormatter(logging.Formatter(log_format, date_format))` |
| 43 | `` |
| 44 | `    # File handler` |
| 45 | `    file_handler = logging.FileHandler(log_dir / "interviewai.log")` |
| 46 | `    file_handler.setLevel(log_level)` |
| 47 | `    file_handler.setFormatter(logging.Formatter(log_format, date_format))` |
| 48 | `` |
| 49 | `    # Root logger configuration` |
| 50 | `    root_logger = logging.getLogger()` |
| 51 | `    root_logger.setLevel(log_level)` |
| 52 | `    root_logger.addHandler(console_handler)` |
| 53 | `    root_logger.addHandler(file_handler)` |
| 54 | `` |
| 55 | `    # Set specific loggers` |
| 56 | `    logging.getLogger("uvicorn").setLevel(logging.INFO)` |
| 57 | `    logging.getLogger("uvicorn.access").addFilter(SensitiveQueryFilter())` |
| 58 | `    logging.getLogger("sqlalchemy.engine").setLevel(` |
| 59 | `        logging.INFO if settings.ENVIRONMENT == "development" else logging.WARNING` |
| 60 | `    )` |
| 61 | `    # Suppress pdfminer warnings (non-critical, occurs with some PDFs)` |
| 62 | `    logging.getLogger("pdfminer.pdfinterp").setLevel(logging.ERROR)` |
| 63 | `` |
| 64 | `` |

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
