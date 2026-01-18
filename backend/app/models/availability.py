"""
Availability rules model for defining working hours.
"""

from datetime import time
from sqlalchemy import Integer, Time, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class AvailabilityRule(Base):
    """
    Defines recurring availability windows for a user.
    Each rule specifies working hours for a specific day of the week.
    """
    __tablename__ = "availability_rules"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    
    # Day of week (0 = Monday, 6 = Sunday)
    day_of_week: Mapped[int] = mapped_column(Integer, nullable=False)
    
    # Time window (in user's timezone)
    start_time: Mapped[time] = mapped_column(Time, nullable=False)
    end_time: Mapped[time] = mapped_column(Time, nullable=False)
    
    # Slot configuration
    slot_duration_min: Mapped[int] = mapped_column(Integer, default=30)  # Duration of each slot
    buffer_min: Mapped[int] = mapped_column(Integer, default=0)  # Buffer after each appointment
    
    # Booking constraints
    min_notice_hours: Mapped[int] = mapped_column(Integer, default=2)  # Minimum advance booking
    max_future_days: Mapped[int] = mapped_column(Integer, default=30)  # How far ahead can book
    
    # Relationship
    user: Mapped["User"] = relationship("User", back_populates="availability_rules")
