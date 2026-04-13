from datetime import datetime, timedelta, timezone
from typing import Any

from pymongo import ASCENDING

from app.core.config import settings
from app.core.security import hash_password, utc_now, verify_password


def normalize_mobile(mobile: str) -> str:
    return mobile.strip().replace(" ", "")


async def ensure_indexes(db) -> None:
    await db.users.create_index([("email", ASCENDING)], unique=True, sparse=True)
    await db.users.create_index([("mobile", ASCENDING)], unique=True, sparse=True)
    await db.otps.create_index([("expires_at", ASCENDING)], expireAfterSeconds=0)
    await db.auth_logs.create_index([("created_at", ASCENDING)])
    await db.bookings.create_index([("user_id", ASCENDING), ("created_at", ASCENDING)])
    await db.bookings.create_index([("booking_ref", ASCENDING)], unique=True)


def identifier_query(identifier: str) -> dict[str, Any]:
    identifier = identifier.strip()
    if "@" in identifier:
        return {"email": identifier.lower()}
    return {"mobile": normalize_mobile(identifier)}


async def get_user_by_identifier(db, identifier: str) -> dict | None:
    q = identifier_query(identifier)
    return await db.users.find_one(q)


async def get_user_by_contact(db, email: str | None, mobile: str | None) -> dict | None:
    q: dict[str, Any] = {}
    if email:
        q["email"] = email.lower()
    if mobile:
        q["mobile"] = normalize_mobile(mobile)
    if not q:
        return None
    return await db.users.find_one(q)


async def create_user(
    db, *, email: str | None, mobile: str | None, password: str, name: str | None
) -> dict:
    doc = {
        "email": email.lower() if email else None,
        "mobile": normalize_mobile(mobile) if mobile else None,
        "password_hash": hash_password(password),
        "name": name,
        "role": "user",
        "travel_preferences": {},
        "is_verified": False,
        "created_at": utc_now(),
        "failed_login_attempts": 0,
        "locked_until": None,
        "last_login_at": None,
    }
    res = await db.users.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc


def is_locked(user: dict) -> bool:
    locked_until = user.get("locked_until")
    if not locked_until:
        return False
    if isinstance(locked_until, datetime):
        return locked_until > utc_now()
    return False


async def record_auth_event(db, *, identifier: str, success: bool, reason: str) -> None:
    await db.auth_logs.insert_one(
        {
            "identifier": identifier,
            "success": success,
            "reason": reason,
            "created_at": utc_now(),
        }
    )


async def verify_login_password(db, *, user: dict, identifier: str, password: str) -> bool:
    if is_locked(user):
        await record_auth_event(db, identifier=identifier, success=False, reason="locked")
        return False

    ok = verify_password(password, user["password_hash"])
    if ok:
        await db.users.update_one(
            {"_id": user["_id"]},
            {
                "$set": {"failed_login_attempts": 0, "last_login_at": utc_now()},
                "$unset": {"locked_until": ""},
            },
        )
        await record_auth_event(db, identifier=identifier, success=True, reason="ok")
        return True

    failed = int(user.get("failed_login_attempts") or 0) + 1
    update: dict[str, Any] = {"failed_login_attempts": failed}
    reason = "invalid_credentials"
    if failed >= settings.max_failed_login_attempts:
        update["locked_until"] = utc_now() + timedelta(minutes=settings.lock_minutes)
        reason = "locked_due_to_failures"
    await db.users.update_one({"_id": user["_id"]}, {"$set": update})
    await record_auth_event(db, identifier=identifier, success=False, reason=reason)
    return False

