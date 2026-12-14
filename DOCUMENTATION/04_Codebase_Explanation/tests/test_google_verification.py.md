# File: `tests/test_google_verification.py`

## 1. File Path

- Repository path: `tests/test_google_verification.py`
- Source file line count: 205

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from __future__ import annotations` |
| 5 | `import base64` |
| 6 | `import hashlib` |
| 7 | `from datetime import UTC, datetime, timedelta` |
| 9 | `import pytest` |
| 11 | `from src.core.config import settings` |
| 12 | `from src.services.auth import google as google_service` |
| 13 | `from src.services.auth.google import (
    GoogleEmailUnverifiedError,
    GoogleTokenError,
    build_authorization_url,
    generate_pkce_pair,
    verify_google_id_token,
)` |
| 20 | `from tests.conftest import make_google_claims` |
| 195 | `from src.api.v1.endpoints.auth import safe_next_path` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 23 | Function | `_patch_google_verify` |
| 26 | Function | `fake_verify` |
| 38 | Function | `test_valid_id_token_returns_claims_and_checks_audience` |
| 50 | Function | `test_nonce_mismatch_is_rejected` |
| 58 | Function | `test_missing_nonce_is_rejected` |
| 67 | Function | `test_unverified_email_is_rejected` |
| 75 | Function | `test_missing_email_verification_claim_is_rejected` |
| 84 | Function | `test_invalid_issuer_is_rejected` |
| 94 | Function | `test_invalid_audience_is_rejected` |
| 104 | Function | `test_invalid_authorized_party_is_rejected` |
| 114 | Function | `test_expired_token_is_rejected` |
| 125 | Function | `test_missing_subject_is_rejected` |
| 133 | Function | `test_missing_email_is_rejected` |
| 141 | Function | `test_signature_verification_failure_is_wrapped` |
| 142 | Function | `fake_verify` |
| 153 | Function | `test_unconfigured_google_is_rejected` |
| 163 | Function | `test_pkce_pair_is_s256_challenge` |
| 180 | Function | `test_authorization_url_contains_required_parameters` |
| 194 | Function | `test_safe_next_path_blocks_open_redirects` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Tests for Google ID-token verification and OAuth helpers."""` |
| 2 | `` |
| 3 | `from __future__ import annotations` |
| 4 | `` |
| 5 | `import base64` |
| 6 | `import hashlib` |
| 7 | `from datetime import UTC, datetime, timedelta` |
| 8 | `` |
| 9 | `import pytest` |
| 10 | `` |
| 11 | `from src.core.config import settings` |
| 12 | `from src.services.auth import google as google_service` |
| 13 | `from src.services.auth.google import (` |
| 14 | `    GoogleEmailUnverifiedError,` |
| 15 | `    GoogleTokenError,` |
| 16 | `    build_authorization_url,` |
| 17 | `    generate_pkce_pair,` |
| 18 | `    verify_google_id_token,` |
| 19 | `)` |
| 20 | `from tests.conftest import make_google_claims` |
| 21 | `` |
| 22 | `` |
| 23 | `def _patch_google_verify(monkeypatch, claims: dict) -&gt; dict:` |
| 24 | `    captured: dict = {}` |
| 25 | `` |
| 26 | `    def fake_verify(id_token, request, audience=None, clock_skew=0):` |
| 27 | `        captured["id_token"] = id_token` |
| 28 | `        captured["audience"] = audience` |
| 29 | `        captured["clock_skew"] = clock_skew` |
| 30 | `        return claims` |
| 31 | `` |
| 32 | `    monkeypatch.setattr(` |
| 33 | `        google_service.google_id_token, "verify_oauth2_token", fake_verify` |
| 34 | `    )` |
| 35 | `    return captured` |
| 36 | `` |
| 37 | `` |
| 38 | `def test_valid_id_token_returns_claims_and_checks_audience(monkeypatch):` |
| 39 | `    claims = make_google_claims(nonce="expected-nonce")` |
| 40 | `    captured = _patch_google_verify(monkeypatch, claims)` |
| 41 | `` |
| 42 | `    result = verify_google_id_token("raw-token", "expected-nonce")` |
| 43 | `` |
| 44 | `    assert result["sub"] == "google-sub-default"` |
| 45 | `    assert captured["id_token"] == "raw-token"` |
| 46 | `    assert captured["audience"] == settings.GOOGLE_CLIENT_ID` |
| 47 | `    assert captured["clock_skew"] &gt; 0` |
| 48 | `` |
| 49 | `` |
| 50 | `def test_nonce_mismatch_is_rejected(monkeypatch):` |
| 51 | `    claims = make_google_claims(nonce="attacker-nonce")` |
| 52 | `    _patch_google_verify(monkeypatch, claims)` |
| 53 | `` |
| 54 | `    with pytest.raises(GoogleTokenError):` |
| 55 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 56 | `` |
| 57 | `` |
| 58 | `def test_missing_nonce_is_rejected(monkeypatch):` |
| 59 | `    claims = make_google_claims()` |
| 60 | `    claims.pop("nonce")` |
| 61 | `    _patch_google_verify(monkeypatch, claims)` |
| 62 | `` |
| 63 | `    with pytest.raises(GoogleTokenError):` |
| 64 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 65 | `` |
| 66 | `` |
| 67 | `def test_unverified_email_is_rejected(monkeypatch):` |
| 68 | `    claims = make_google_claims(email_verified=False, nonce="expected-nonce")` |
| 69 | `    _patch_google_verify(monkeypatch, claims)` |
| 70 | `` |
| 71 | `    with pytest.raises(GoogleEmailUnverifiedError):` |
| 72 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 73 | `` |
| 74 | `` |
| 75 | `def test_missing_email_verification_claim_is_rejected(monkeypatch):` |
| 76 | `    claims = make_google_claims(nonce="expected-nonce")` |
| 77 | `    claims.pop("email_verified")` |
| 78 | `    _patch_google_verify(monkeypatch, claims)` |
| 79 | `` |
| 80 | `    with pytest.raises(GoogleEmailUnverifiedError):` |
| 81 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 82 | `` |
| 83 | `` |
| 84 | `def test_invalid_issuer_is_rejected(monkeypatch):` |
| 85 | `    claims = make_google_claims(` |
| 86 | `        iss="https://evil.example.com", nonce="expected-nonce"` |
| 87 | `    )` |
| 88 | `    _patch_google_verify(monkeypatch, claims)` |
| 89 | `` |
| 90 | `    with pytest.raises(GoogleTokenError):` |
| 91 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 92 | `` |
| 93 | `` |
| 94 | `def test_invalid_audience_is_rejected(monkeypatch):` |
| 95 | `    claims = make_google_claims(` |
| 96 | `        aud="other-client.apps.googleusercontent.com", nonce="expected-nonce"` |
| 97 | `    )` |
| 98 | `    _patch_google_verify(monkeypatch, claims)` |
| 99 | `` |
| 100 | `    with pytest.raises(GoogleTokenError):` |
| 101 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 102 | `` |
| 103 | `` |
| 104 | `def test_invalid_authorized_party_is_rejected(monkeypatch):` |
| 105 | `    claims = make_google_claims(` |
| 106 | `        azp="other-client.apps.googleusercontent.com", nonce="expected-nonce"` |
| 107 | `    )` |
| 108 | `    _patch_google_verify(monkeypatch, claims)` |
| 109 | `` |
| 110 | `    with pytest.raises(GoogleTokenError):` |
| 111 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 112 | `` |
| 113 | `` |
| 114 | `def test_expired_token_is_rejected(monkeypatch):` |
| 115 | `    past = datetime.now(UTC) - timedelta(hours=1)` |
| 116 | `    claims = make_google_claims(` |
| 117 | `        exp=int(past.timestamp()), nonce="expected-nonce"` |
| 118 | `    )` |
| 119 | `    _patch_google_verify(monkeypatch, claims)` |
| 120 | `` |
| 121 | `    with pytest.raises(GoogleTokenError):` |
| 122 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 123 | `` |
| 124 | `` |
| 125 | `def test_missing_subject_is_rejected(monkeypatch):` |
| 126 | `    claims = make_google_claims(sub="", nonce="expected-nonce")` |
| 127 | `    _patch_google_verify(monkeypatch, claims)` |
| 128 | `` |
| 129 | `    with pytest.raises(GoogleTokenError):` |
| 130 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 131 | `` |
| 132 | `` |
| 133 | `def test_missing_email_is_rejected(monkeypatch):` |
| 134 | `    claims = make_google_claims(email="  ", nonce="expected-nonce")` |
| 135 | `    _patch_google_verify(monkeypatch, claims)` |
| 136 | `` |
| 137 | `    with pytest.raises(GoogleTokenError):` |
| 138 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 139 | `` |
| 140 | `` |
| 141 | `def test_signature_verification_failure_is_wrapped(monkeypatch):` |
| 142 | `    def fake_verify(*args, **kwargs):` |
| 143 | `        raise ValueError("bad signature")` |
| 144 | `` |
| 145 | `    monkeypatch.setattr(` |
| 146 | `        google_service.google_id_token, "verify_oauth2_token", fake_verify` |
| 147 | `    )` |
| 148 | `` |
| 149 | `    with pytest.raises(GoogleTokenError):` |
| 150 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 151 | `` |
| 152 | `` |
| 153 | `def test_unconfigured_google_is_rejected(monkeypatch):` |
| 154 | `    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "")` |
| 155 | `` |
| 156 | `    with pytest.raises(google_service.GoogleConfigurationError):` |
| 157 | `        verify_google_id_token("raw-token", "expected-nonce")` |
| 158 | `` |
| 159 | `    with pytest.raises(google_service.GoogleConfigurationError):` |
| 160 | `        build_authorization_url("state", "nonce", "challenge")` |
| 161 | `` |
| 162 | `` |
| 163 | `def test_pkce_pair_is_s256_challenge():` |
| 164 | `    verifier, challenge = generate_pkce_pair()` |
| 165 | `` |
| 166 | `    expected = (` |
| 167 | `        base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest())` |
| 168 | `        .rstrip(b"=")` |
| 169 | `        .decode()` |
| 170 | `    )` |
| 171 | `    assert challenge == expected` |
| 172 | `    assert 43 &lt;= len(verifier) &lt;= 128` |
| 173 | `    assert "=" not in challenge` |
| 174 | `` |
| 175 | `    second_verifier, second_challenge = generate_pkce_pair()` |
| 176 | `    assert verifier != second_verifier` |
| 177 | `    assert challenge != second_challenge` |
| 178 | `` |
| 179 | `` |
| 180 | `def test_authorization_url_contains_required_parameters():` |
| 181 | `    url = build_authorization_url("state-value", "nonce-value", "challenge")` |
| 182 | `` |
| 183 | `    assert url.startswith("https://accounts.google.com/o/oauth2/v2/auth?")` |
| 184 | `    assert "client_id=test-client.apps.googleusercontent.com" in url` |
| 185 | `    assert "redirect_uri=http%3A%2F%2Flocalhost%3A8003%2Fapi%2Fv1%2Fauth%2Fgoogle%2Fcallback" in url` |
| 186 | `    assert "response_type=code" in url` |
| 187 | `    assert "scope=openid+email+profile" in url` |
| 188 | `    assert "state=state-value" in url` |
| 189 | `    assert "nonce=nonce-value" in url` |
| 190 | `    assert "code_challenge=challenge" in url` |
| 191 | `    assert "code_challenge_method=S256" in url` |
| 192 | `` |
| 193 | `` |
| 194 | `def test_safe_next_path_blocks_open_redirects():` |
| 195 | `    from src.api.v1.endpoints.auth import safe_next_path` |
| 196 | `` |
| 197 | `    assert safe_next_path("/dashboard") == "/dashboard"` |
| 198 | `    assert safe_next_path("/dashboard/interviews?id=1") == (` |
| 199 | `        "/dashboard/interviews?id=1"` |
| 200 | `    )` |
| 201 | `    assert safe_next_path(None) == "/dashboard"` |
| 202 | `    assert safe_next_path("https://evil.example.com") == "/dashboard"` |
| 203 | `    assert safe_next_path("//evil.example.com") == "/dashboard"` |
| 204 | `    assert safe_next_path("/\\evil.example.com") == "/dashboard"` |
| 205 | `    assert safe_next_path("dashboard") == "/dashboard"` |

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
