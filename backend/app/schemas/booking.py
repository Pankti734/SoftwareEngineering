from datetime import datetime, date
from typing import Literal

from pydantic import BaseModel, Field


class PassengerIn(BaseModel):
    name: str
    age: int = Field(..., ge=0, le=120)
    id_number: str


class BookingCreateIn(BaseModel):
    service_type: Literal["flight", "hotel", "bus", "train", "cab", "package"]
    source: str
    destination: str
    travel_date: date
    passengers: list[PassengerIn] = Field(..., min_length=1)
    base_cost: float = Field(..., gt=0)
    taxes: float = Field(default=0, ge=0)
    service_charges: float = Field(default=0, ge=0)
    accept_terms: bool = True  # REQ-NF-22


class BookingOut(BaseModel):
    id: str = Field(..., alias="_id")
    user_id: str
    booking_ref: str
    status: Literal["confirmed", "cancelled", "completed"] = "confirmed"
    service_type: str
    source: str
    destination: str
    travel_date: date
    passengers: list[dict]
    total_cost: float
    created_at: datetime

