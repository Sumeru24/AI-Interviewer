"""User-related Pydantic schemas."""

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    """Schema for user registration."""

    email: EmailStr
    password: str = Field(..., min_length=8, max_length=100)
    full_name: str | None = Field(None, max_length=255)


class UserLogin(BaseModel):
    """Schema for user login."""

    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Schema for user response."""

    id: int
    email: str
    full_name: str | None
    avatar_url: str | None = None
    auth_provider: str = "local"
    is_active: bool
    is_verified: bool
    created_at: str
    last_login_at: str | None = None

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    """Schema for authentication token response.

    ``access_token`` is retained for backwards compatibility with API clients
    that still use Bearer authentication. The web frontend ignores it and uses
    the HttpOnly session cookies instead.
    """

    access_token: str
    token_type: str = "bearer"
    user: UserResponse | None = None
