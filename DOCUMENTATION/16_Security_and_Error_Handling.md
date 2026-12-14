# 16. Security and Error Handling

## Authentication Security

- Passwords use bcrypt hashing.
- Access JWT and opaque refresh token patterns are separated.
- Refresh tokens are stored as SHA-256 hashes.
- Sessions can be revoked in PostgreSQL.
- Auth cookies are HttpOnly.
- Secure cookies are automatic outside development.
- Cookie SameSite and domain settings are configurable.
- Google OAuth uses state, nonce, PKCE S256, and ID-token verification.

## Authorization

Every owned-resource route is expected to query by both resource ID and `user_id`. Interview and resume routes implement this pattern. Account activation is checked by `get_current_user`.

## CORS and Origin Checks

FastAPI CORS uses explicit allowed origins. The custom origin middleware checks browser-mutating requests against allowed origins or known relative origins.

## Secret Handling

Credentials are loaded from environment variables/Pydantic settings and Docker environment. `.env` is the local configuration mechanism and must not be committed with real values.

## Error Handling

- Pydantic catches malformed request data.
- HTTP exceptions use status and detail.
- Database and external-service exceptions are logged.
- Interview routes return 500 on graph/external operation failure.
- Completion endpoint intentionally marks completed in one catch path even after closing failure; this is a resilience behavior with a possible reporting/closing trade-off.
- Frontend parses detail strings and arrays.

## Security Considerations

The Docker socket mounted into API/agent containers is privileged in development. Production deployments should avoid mounting it or use a dedicated sandbox service with strict isolation. External provider keys must not reach browser bundles. Google client secrets remain server-side.
