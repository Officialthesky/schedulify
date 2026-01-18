"""
Availability Pydantic schemas.
"""

from datetime import time, datetime
from pydantic import BaseModel, Field


class AvailabilityRuleCreate(BaseModel):
    """Schema for creating an availability rule."""
    day_of_week: int = Field(..., ge=0, le=6)  # 0=Monday, 6=Sunday
    start_time: time
    end_time: time
    slot_duration_min: int = Field(30, ge=15, le=240)
    buffer_min: int = Field(0, ge=0, le=60)
    min_notice_hours: int = Field(2, ge=0, le=168)  # Up to 1 week
    max_future_days: int = Field(30, ge=1, le=365)


class AvailabilityRuleResponse(BaseModel):
    """Schema for availability rule response."""
    id: int
    user_id: int
    day_of_week: int
    start_time: time
    end_time: time
    slot_duration_min: int
    buffer_min: int
    min_notice_hours: int
    max_future_days: int
    
    class Config:
        from_attributes = True


class AvailabilityRuleUpdate(BaseModel):
    """Schema for updating an availability rule."""
    start_time: time | None = None
    end_time: time | None = None
    slot_duration_min: int | None = Field(None, ge=15, le=240)
    buffer_min: int | None = Field(None, ge=0, le=60)
    min_notice_hours: int | None = Field(None, ge=0, le=168)
    max_future_days: int | None = Field(None, ge=1, le=365)


class TimeSlot(BaseModel):
    """A single available time slot."""
    start_time: datetime
    end_time: datetime
    available: bool = True


class AvailableSlotsResponse(BaseModel):
    """Response with available slots for a specific date."""
    date: str  # YYYY-MM-DD
    timezone: str
    slots: list[TimeSlot]
