"""Tests for Google ID-token verification and OAuth helpers."""

from __future__ import annotations

import base64
import hashlib
from datetime import UTC, datetime, timedelta

import pytest

from src.core.config import settings
from src.services.auth import google as google_service
from src.services.auth.google import (
    GoogleEmailUnverifiedError,
    GoogleTokenError,
    build_authorization_url,
    generate_pkce_pair,
    verify_google_id_token,
)
from tests.conftest import make_google_claims


def _patch_google_verify(monkeypatch, claims: dict) -> dict:
    captured: dict = {}

    def fake_verify(id_token, request, audience=None, clock_skew=0):
        captured["id_token"] = id_token
        captured["audience"] = audience
        captured["clock_skew"] = clock_skew
        return claims

    monkeypatch.setattr(
        google_service.google_id_token, "verify_oauth2_token", fake_verify
    )
    return captured


def test_valid_id_token_returns_claims_and_checks_audience(monkeypatch):
    claims = make_google_claims(nonce="expected-nonce")
    captured = _patch_google_verify(monkeypatch, claims)

    result = verify_google_id_token("raw-token", "expected-nonce")

    assert result["sub"] == "google-sub-default"
    assert captured["id_token"] == "raw-token"
    assert captured["audience"] == settings.GOOGLE_CLIENT_ID
    assert captured["clock_skew"] > 0


def test_nonce_mismatch_is_rejected(monkeypatch):
    claims = make_google_claims(nonce="attacker-nonce")
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_missing_nonce_is_rejected(monkeypatch):
    claims = make_google_claims()
    claims.pop("nonce")
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_unverified_email_is_rejected(monkeypatch):
    claims = make_google_claims(email_verified=False, nonce="expected-nonce")
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleEmailUnverifiedError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_missing_email_verification_claim_is_rejected(monkeypatch):
    claims = make_google_claims(nonce="expected-nonce")
    claims.pop("email_verified")
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleEmailUnverifiedError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_invalid_issuer_is_rejected(monkeypatch):
    claims = make_google_claims(
        iss="https://evil.example.com", nonce="expected-nonce"
    )
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_invalid_audience_is_rejected(monkeypatch):
    claims = make_google_claims(
        aud="other-client.apps.googleusercontent.com", nonce="expected-nonce"
    )
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_invalid_authorized_party_is_rejected(monkeypatch):
    claims = make_google_claims(
        azp="other-client.apps.googleusercontent.com", nonce="expected-nonce"
    )
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_expired_token_is_rejected(monkeypatch):
    past = datetime.now(UTC) - timedelta(hours=1)
    claims = make_google_claims(
        exp=int(past.timestamp()), nonce="expected-nonce"
    )
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_missing_subject_is_rejected(monkeypatch):
    claims = make_google_claims(sub="", nonce="expected-nonce")
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_missing_email_is_rejected(monkeypatch):
    claims = make_google_claims(email="  ", nonce="expected-nonce")
    _patch_google_verify(monkeypatch, claims)

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_signature_verification_failure_is_wrapped(monkeypatch):
    def fake_verify(*args, **kwargs):
        raise ValueError("bad signature")

    monkeypatch.setattr(
        google_service.google_id_token, "verify_oauth2_token", fake_verify
    )

    with pytest.raises(GoogleTokenError):
        verify_google_id_token("raw-token", "expected-nonce")


def test_unconfigured_google_is_rejected(monkeypatch):
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "")

    with pytest.raises(google_service.GoogleConfigurationError):
        verify_google_id_token("raw-token", "expected-nonce")

    with pytest.raises(google_service.GoogleConfigurationError):
        build_authorization_url("state", "nonce", "challenge")


def test_pkce_pair_is_s256_challenge():
    verifier, challenge = generate_pkce_pair()

    expected = (
        base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest())
        .rstrip(b"=")
        .decode()
    )
    assert challenge == expected
    assert 43 <= len(verifier) <= 128
    assert "=" not in challenge

    second_verifier, second_challenge = generate_pkce_pair()
    assert verifier != second_verifier
    assert challenge != second_challenge


def test_authorization_url_contains_required_parameters():
    url = build_authorization_url("state-value", "nonce-value", "challenge")

    assert url.startswith("https://accounts.google.com/o/oauth2/v2/auth?")
    assert "client_id=test-client.apps.googleusercontent.com" in url
    assert "redirect_uri=http%3A%2F%2Flocalhost%3A8003%2Fapi%2Fv1%2Fauth%2Fgoogle%2Fcallback" in url
    assert "response_type=code" in url
    assert "scope=openid+email+profile" in url
    assert "state=state-value" in url
    assert "nonce=nonce-value" in url
    assert "code_challenge=challenge" in url
    assert "code_challenge_method=S256" in url


def test_safe_next_path_blocks_open_redirects():
    from src.api.v1.endpoints.auth import safe_next_path

    assert safe_next_path("/dashboard") == "/dashboard"
    assert safe_next_path("/dashboard/interviews?id=1") == (
        "/dashboard/interviews?id=1"
    )
    assert safe_next_path(None) == "/dashboard"
    assert safe_next_path("https://evil.example.com") == "/dashboard"
    assert safe_next_path("//evil.example.com") == "/dashboard"
    assert safe_next_path("/\\evil.example.com") == "/dashboard"
    assert safe_next_path("dashboard") == "/dashboard"
