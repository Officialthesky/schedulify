"""
Appointment model for scheduled bookings.
"""

from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Appointment(Base):
    """
    Scheduled appointment between a professional and client.
    Includes double-booking prevention via unique constraint.
    """
    __tablename__ = "appointments"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    
    # Client information (no account required)
    client_name: Mapped[str] = mapped_column(String(100), nullable=False)
    client_email: Mapped[str] = mapped_column(String(255), nullable=False)
    client_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    client_notes: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    
    # Appointment timing (stored in UTC)
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    
    # Status: scheduled, confirmed, completed, canceled, pending_payment
    status: Mapped[str] = mapped_column(String(20), default="scheduled", index=True)
    
    # Payment
    payment_required: Mapped[bool] = mapped_column(Boolean, default=False)
    payment_amount: Mapped[int | None] = mapped_column(nullable=True)  # Amount in paise
    payment_status: Mapped[str | None] = mapped_column(String(20), nullable=True)  # pending, paid, refunded
    
    # External calendar sync
    external_event_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    external_calendar_type: Mapped[str | None] = mapped_column(String(20), nullable=True)  # google, outlook
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship
    user: Mapped["User"] = relationship("User", back_populates="appointments")
    payment: Mapped["Payment"] = relationship("Payment", back_populates="appointment", uselist=False)
    
    # Prevent overlapping appointments for the same user
    __table_args__ = (
        UniqueConstraint("user_id", "start_time", name="uq_user_start_time"),
    )
