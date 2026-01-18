"""
Appointment Pydantic schemas.
"""

from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


class AppointmentCreate(BaseModel):
    """Schema for creating an appointment (client booking)."""
    username: str  # Professional's username
    start_time: datetime  # ISO format datetime
    client_name: str = Field(..., min_length=1, max_length=100)
    client_email: EmailStr
    client_phone: str | None = Field(None, pattern=r"^\+?[0-9]{10,15}$")
    client_notes: str | None = Field(None, max_length=1000)


class AppointmentResponse(BaseModel):
    """Schema for appointment response."""
    id: int
    user_id: int
    client_name: str
    client_email: str
    client_phone: str | None
    client_notes: str | None
    start_time: datetime
    end_time: datetime
    status: str
    payment_required: bool
    payment_amount: int | None
    payment_status: str | None
    created_at: datetime
    
    # Include professional info for client display
    professional_name: str | None = None
    professional_username: str | None = None
    
    class Config:
        from_attributes = True


class AppointmentUpdate(BaseModel):
    """Schema for updating an appointment (professional only)."""
    status: str | None = Field(None, pattern="^(scheduled|confirmed|completed|canceled)$")
    client_notes: str | None = Field(None, max_length=1000)


class AppointmentListResponse(BaseModel):
    """Schema for listing appointments with pagination."""
    appointments: list[AppointmentResponse]
    total: int
    page: int
    page_size: int
