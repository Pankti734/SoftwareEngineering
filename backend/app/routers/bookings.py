import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import get_current_user
from app.db.mongo import get_db
from app.db.utils import str_id
from app.schemas.booking import BookingCreateIn

router = APIRouter(prefix="/bookings", tags=["bookings"])


def make_booking_ref() -> str:
    ts = datetime.now(timezone.utc).strftime("%Y%m%d")
    rand = secrets.token_hex(3).upper()
    return f"TNX-{ts}-{rand}"


@router.post("")
async def create_booking(payload: BookingCreateIn, user=Depends(get_current_user), db=Depends(get_db)):
    if not payload.accept_terms:
        raise HTTPException(status_code=400, detail="Terms must be accepted before booking.")

    total_cost = float(payload.base_cost + payload.taxes + payload.service_charges)
    doc = {
        "user_id": user["_id"],
        "booking_ref": make_booking_ref(),  # REQ-F-30
        "status": "confirmed",
        "service_type": payload.service_type,
        "source": payload.source,
        "destination": payload.destination,
        # Mongo can't encode `datetime.date` directly; store as ISO string.
        "travel_date": payload.travel_date.isoformat(),
        "passengers": [p.model_dump() for p in payload.passengers],  # REQ-F-28
        "total_cost": total_cost,  # REQ-F-29
        "created_at": datetime.now(timezone.utc),
    }
    try:
        res = await db.bookings.insert_one(doc)
    except Exception:
        # retry once in the rare case booking_ref collides
        doc["booking_ref"] = make_booking_ref()
        res = await db.bookings.insert_one(doc)

    doc["_id"] = res.inserted_id
    return {"booking": str_id(doc)}


@router.get("")
async def list_bookings(user=Depends(get_current_user), db=Depends(get_db)):
    cursor = db.bookings.find({"user_id": user["_id"]}).sort("created_at", -1)
    bookings = [str_id(b) async for b in cursor]
    return {"bookings": bookings}

