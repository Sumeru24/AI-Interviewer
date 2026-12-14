# File: `src/core/security.py`

## 1. File Path

- Repository path: `src/core/security.py`
- Source file line count: 81

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import hashlib` |
| 4 | `from datetime import UTC, datetime, timedelta` |
| 6 | `import bcrypt` |
| 7 | `from jose import JWTError, jwt` |
| 9 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 14 | Function | `verify_password` |
| 34 | Function | `get_password_hash` |
| 45 | Function | `create_access_token` |
| 68 | Function | `decode_access_token` |
| 79 | Function | `hash_token` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Security utilities for authentication and password hashing."""` |
| 2 | `` |
| 3 | `import hashlib` |
| 4 | `from datetime import UTC, datetime, timedelta` |
| 5 | `` |
| 6 | `import bcrypt` |
| 7 | `from jose import JWTError, jwt` |
| 8 | `` |
| 9 | `from src.core.config import settings` |
| 10 | `` |
| 11 | `ACCESS_TOKEN_TYPE = "access"` |
| 12 | `` |
| 13 | `` |
| 14 | `def verify_password(plain_password: str, hashed_password: str) -&gt; bool:` |
| 15 | `    """Verify a password against its hash."""` |
| 16 | `    try:` |
| 17 | `        # Check if the hash is already encoded as bytes` |
| 18 | `        if isinstance(hashed_password, str):` |
| 19 | `            hashed_password_bytes = hashed_password.encode("utf-8")` |
| 20 | `        else:` |
| 21 | `            hashed_password_bytes = hashed_password` |
| 22 | `` |
| 23 | `        # Check if the password is already encoded as bytes` |
| 24 | `        if isinstance(plain_password, str):` |
| 25 | `            plain_password_bytes = plain_password.encode("utf-8")` |
| 26 | `        else:` |
| 27 | `            plain_password_bytes = plain_password` |
| 28 | `` |
| 29 | `        return bcrypt.checkpw(plain_password_bytes, hashed_password_bytes)` |
| 30 | `    except Exception:` |
| 31 | `        return False` |
| 32 | `` |
| 33 | `` |
| 34 | `def get_password_hash(password: str) -&gt; str:` |
| 35 | `    """Hash a password using bcrypt."""` |
| 36 | `    # Encode password to bytes` |
| 37 | `    password_bytes = password.encode("utf-8")` |
| 38 | `    # Generate salt and hash` |
| 39 | `    salt = bcrypt.gensalt(rounds=12)` |
| 40 | `    hashed = bcrypt.hashpw(password_bytes, salt)` |
| 41 | `    # Return as string` |
| 42 | `    return hashed.decode("utf-8")` |
| 43 | `` |
| 44 | `` |
| 45 | `def create_access_token(` |
| 46 | `    data: dict,` |
| 47 | `    expires_delta: timedelta \| None = None,` |
| 48 | `    token_type: str = ACCESS_TOKEN_TYPE,` |
| 49 | `) -&gt; str:` |
| 50 | `    """Create a JWT access token."""` |
| 51 | `    to_encode = data.copy()` |
| 52 | `    now = datetime.now(UTC)` |
| 53 | `    if expires_delta:` |
| 54 | `        expire = now + expires_delta` |
| 55 | `    else:` |
| 56 | `        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)` |
| 57 | `` |
| 58 | `    to_encode.update(` |
| 59 | `        {` |
| 60 | `            "exp": expire,` |
| 61 | `            "iat": now,` |
| 62 | `            "type": token_type,` |
| 63 | `        }` |
| 64 | `    )` |
| 65 | `    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)` |
| 66 | `` |
| 67 | `` |
| 68 | `def decode_access_token(token: str) -&gt; dict \| None:` |
| 69 | `    """Decode and verify a JWT access token."""` |
| 70 | `    try:` |
| 71 | `        payload = jwt.decode(` |
| 72 | `            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]` |
| 73 | `        )` |
| 74 | `        return payload` |
| 75 | `    except JWTError:` |
| 76 | `        return None` |
| 77 | `` |
| 78 | `` |
| 79 | `def hash_token(token: str) -&gt; str:` |
| 80 | `    """Hash a refresh token before storing it in the database."""` |
| 81 | `    return hashlib.sha256(token.encode("utf-8")).hexdigest()` |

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
