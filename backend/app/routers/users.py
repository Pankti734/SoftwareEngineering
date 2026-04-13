from fastapi import APIRouter, Depends, HTTPException

from app.core.deps import get_current_user
from app.db.mongo import get_db
from app.db.utils import oid, str_id
from app.schemas.user import UserPublic, UserUpdate

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserPublic)
async def me(user=Depends(get_current_user)):
    return user


@router.put("/me", response_model=UserPublic)
async def update_me(payload: UserUpdate, user=Depends(get_current_user), db=Depends(get_db)):
    updates = payload.model_dump(exclude_unset=True)
    # keep demo simple: do not allow changing primary identifiers without re-verification flow
    if "email" in updates or "mobile" in updates:
        raise HTTPException(status_code=400, detail="Email/mobile change not supported in this demo.")

    if "travel_preferences" in updates and updates["travel_preferences"] is None:
        updates["travel_preferences"] = {}

    if not updates:
        return user

    await db.users.update_one({"_id": oid(user["_id"])}, {"$set": updates})
    fresh = await db.users.find_one({"_id": oid(user["_id"])})
    return str_id(fresh)

