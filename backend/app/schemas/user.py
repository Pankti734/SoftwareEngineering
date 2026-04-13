from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field


class UserPublic(BaseModel):
    id: str = Field(..., alias="_id")
    email: Optional[EmailStr] = None
    mobile: Optional[str] = None
    name: Optional[str] = None
    role: Literal["user", "vendor", "admin"] = "user"
    travel_preferences: dict = Field(default_factory=dict)
    is_verified: bool = False
    created_at: datetime


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    mobile: Optional[str] = None
    travel_preferences: Optional[dict] = None

