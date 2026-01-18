"""
Pydantic schemas package.
"""

from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserResponse,
    UserUpdate,
    Token,
    TokenData,
)
from app.schemas.availability import (
    AvailabilityRuleCreate,
    AvailabilityRuleResponse,
    AvailabilityRuleUpdate,
    TimeSlot,
    AvailableSlotsResponse,
)
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentResponse,
    AppointmentUpdate,
)
from app.schemas.payment import (
    PaymentOrderCreate,
    PaymentOrderResponse,
    PaymentVerify,
)

__all__ = [
    # User
    "UserCreate",
    "UserLogin",
    "UserResponse",
    "UserUpdate",
    "Token",
    "TokenData",
    # Availability
    "AvailabilityRuleCreate",
    "AvailabilityRuleResponse",
    "AvailabilityRuleUpdate",
    "TimeSlot",
    "AvailableSlotsResponse",
    # Appointment
    "AppointmentCreate",
    "AppointmentResponse",
    "AppointmentUpdate",
    # Payment
    "PaymentOrderCreate",
    "PaymentOrderResponse",
    "PaymentVerify",
]
