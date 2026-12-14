"""Main FastAPI application entry point."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.v1.router import api_router
from src.core.config import settings
from src.core.database import Base, engine
from src.core.logging import setup_logging
from src.core.middleware import OriginCheckMiddleware

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events."""
    # Startup
    setup_logging()
    # Create database tables if they don't exist (migrations handle schema changes)
    # This ensures tables exist even if migrations haven't run yet
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    if not settings.google_oauth_configured:
        logger.warning(
            "Google OAuth is not configured; Google sign-in is disabled"
        )
    if settings.COOKIE_SAMESITE == "none" and not settings.cookie_secure:
        logger.warning(
            "COOKIE_SAMESITE=none requires secure cookies; "
            "enable HTTPS and COOKIE_SECURE in production"
        )

    yield
    # Shutdown


app = FastAPI(
    title="InterviewAI API",
    description="Voice-based interview preparation platform",
    version="0.1.0",
    lifespan=lifespan,
)

# Starlette applies middleware in reverse registration order, so the CORS
# middleware is registered last and wraps the origin check.
app.add_middleware(OriginCheckMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600,
)

# Include API router
app.include_router(api_router, prefix="/api/v1")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "interviewai"}


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "InterviewAI API", "version": "0.1.0"}
