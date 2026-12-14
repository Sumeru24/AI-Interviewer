# 14. Problems Encountered and Solutions

## Verified or Potential Problems

### 1. OAuth State Security

- **Why the code addresses it:** OAuth callbacks must resist CSRF and replay.
- **Implementation:** The application generates state/nonce/PKCE, stores state in Redis and a signed cookie, consumes Redis state once, and validates the ID token issuer/audience/nonce.
- **Potential symptom:** Callback 401/redirect error.
- **Defense:** An attacker cannot complete the callback if state or nonce is missing or mismatched.

### 2. Session Revocation

- **Potential challenge:** A JWT could remain usable after logout if validation was stateless.
- **Solution:** Access tokens include `sid`; validation loads the matching database auth session and checks revocation/expiry.
- **Prevention:** Keep refresh rotation and session expiry aligned.

### 3. Conversation State Pollution

- **Code indication:** `interview_to_state` filters wrong interview IDs/timestamps and validates state IDs before database write.
- **Potential symptom:** Cross-interview transcript contamination or wrong interview state.
- **Solution:** Attach interview metadata to messages and validate state against `interview_id/user_id`.

### 4. Append-Only State Duplication

- **Code indication:** LangGraph fields use `operator.add` reducers and `Overwrite` wrappers.
- **Root cause:** Refeeding a full snapshot into a reducer can append old data again.
- **Solution:** Wrap existing snapshot values in `Overwrite` before invoking the graph.

### 5. LiveKit Agent Startup Latency

- **Code indication:** `interview_agent.py` defers heavy imports and bootstraps resources before connecting.
- **Potential symptom:** Agent participant not ready or LiveKit handshake timeout.
- **Solution:** Extract metadata, initialize resources first, then connect and start the session.

### 6. Candidate Silence

- **Potential symptom:** Interview stalls after a spoken question.
- **Solution:** Watch for answer state; check after 12 seconds, then treat continued silence as "I don't know" and generate a follow-up.
- **Prevention:** Cancel timers when speaking or disconnect occurs.

### 7. Docker Sandbox Security and Availability

- **Potential challenge:** Running containers with host socket access or malformed images.
- **Solution:** Timeout, memory, CPU limits and Docker SDK abstraction.
- **Defense:** The API container is not the only available isolation boundary; containers are constrained.
- **Remaining risk:** Socket access is privileged and must be restricted in production.

### 8. Frontend 401 Without Login Loop

- **Potential challenge:** Access cookie expiry.
- **Solution:** Central API client refreshes once, retries request, and dispatches session-expired if refresh fails.
- **Prevention:** Exclude login/register/refresh/logout paths from automatic refresh recursion.

## Historical Claim Notice

Only these are described as **potential** challenges unless repository comments, tests, or implementation evidence show a specific past incident. The project history has not been used to fabricate a historical incident timeline.
