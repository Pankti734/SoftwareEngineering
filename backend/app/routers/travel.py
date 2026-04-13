from datetime import date
from random import randint

from fastapi import APIRouter, Depends, Query

from app.core.deps import get_current_user

router = APIRouter(prefix="/travel", tags=["travel"])


@router.get("/search")
async def search_travel(
    service_type: str = Query("flight"),
    source: str = Query(..., min_length=2),
    destination: str = Query(..., min_length=2),
    travel_date: date = Query(...),
    passengers: int = Query(1, ge=1, le=9),
    _user=Depends(get_current_user),
):
    # SRS mentions real-time third party providers; this demo returns mock results.
    base = randint(1200, 6500) * passengers
    options = []
    for i in range(1, 6):
        options.append(
            {
                "option_id": f"OPT-{service_type.upper()}-{i}",
                "service_type": service_type,
                "source": source,
                "destination": destination,
                "travel_date": str(travel_date),
                "provider": f"DemoProvider {i}",
                "base_cost": float(base + i * 199),
                "taxes": float((base + i * 199) * 0.12),
                "service_charges": 49.0,
                "rating": round(3.5 + (i % 3) * 0.4, 1),
                "duration_minutes": randint(45, 240),
            }
        )
    return {"results": options}

