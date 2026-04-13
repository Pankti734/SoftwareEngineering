import re
from datetime import datetime, timedelta, timezone
from typing import Any

from jose import jwt
from passlib.context import CryptContext

from app.core.config import settings

# `bcrypt` has a 72-byte input limit; `bcrypt_sha256` avoids that by pre-hashing.
pwd_context = CryptContext(schemes=["bcrypt_sha256"], deprecated="auto")

SPECIAL_SET = r"[@#$%&!]"


def verify_password_complexity(password: str) -> None:
    # REQ-F-07 / REQ-F-18
    if len(password) < 6:
        raise ValueError("Password must be at least 6 characters long.")
    if not re.search(r"[A-Za-z]", password):
        raise ValueError("Password must include at least one alphabetic character.")
    if not re.search(r"\d", password):
        raise ValueError("Password must include at least one numeric digit.")
    if not re.search(SPECIAL_SET, password):
        raise ValueError(
            "Password must include at least one special character from {@,#,$,%,&,!}."
        )


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return pwd_context.verify(password, password_hash)


def create_access_token(subject: str, extra_claims: dict[str, Any] | None = None) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=settings.access_token_exp_minutes)
    payload: dict[str, Any] = {"sub": subject, "iat": int(now.timestamp()), "exp": expire}
    if extra_claims:
        payload.update(extra_claims)
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])


def utc_now() -> datetime:
    return datetime.now(timezone.utc)

