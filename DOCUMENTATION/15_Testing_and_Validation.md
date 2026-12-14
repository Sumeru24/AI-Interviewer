# 15. Testing and Validation

## Existing Test Files

| Test File | Focus |
|---|---|
| `tests/conftest.py` | Async test setup and shared fixtures |
| `tests/test_auth_flow.py` | Authentication flow |
| `tests/test_google_verification.py` | Google account verification |
| `tests/test_interview_duration.py` | Interview duration behavior |
| `tests/test_state_manager.py` | Database/LangGraph state conversion |

## Test Technologies

- pytest
- pytest-asyncio
- aiosqlite
- fakeredis
- HTTPX

## Run Tests

```powershell
pytest
```

For frontend code, the package provides ESLint and Next.js build scripts:

```powershell
cd frontend
npm run lint
npm run build
```

## Validation Matrix

| Scenario | Verification |
|---|---|
| User registration | 201 and auth cookies |
| Duplicate email | Reject duplicate registration |
| Protected route | 401 with missing/invalid session |
| Logout | Session revoked and cookies cleared |
| Resume upload | File stored and background status |
| Interview create | 201, resume ownership verified |
| Time limit | Request outside duration is blocked |
| Code execute | Docker result includes stdout/stderr/exit code |
| Report generate | Status transitions and JSON envelope |
| Voice room | LiveKit token/room and agent participant |

## Testing Gaps

The current test suite is narrower than the full feature set. Frontend E2E tests and broad route coverage may require expansion. Docker sandbox and external LiveKit/Google integrations depend on credentials and infrastructure and should be tested separately from unit tests.
