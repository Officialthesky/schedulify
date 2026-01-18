"""
Integration tokens model for external service OAuth credentials.
"""

from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class IntegrationToken(Base):
    """
    Stores OAuth tokens for external calendar integrations.
    Supports Google Calendar and Microsoft Outlook.
    """
    __tablename__ = "integration_tokens"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    
    # Provider: google, microsoft
    provider: Mapped[str] = mapped_column(String(20), nullable=False)
    
    # OAuth tokens (encrypted in production)
    access_token: Mapped[str] = mapped_column(Text, nullable=False)
    refresh_token: Mapped[str | None] = mapped_column(Text, nullable=True)
    token_expiry: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    
    # Provider-specific data
    provider_email: Mapped[str | None] = mapped_column(String(255), nullable=True)  # Connected account email
    calendar_id: Mapped[str | None] = mapped_column(String(255), nullable=True)  # Specific calendar to sync
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship
    user: Mapped["User"] = relationship("User", back_populates="integrations")
    
    # One integration per provider per user
    __table_args__ = (
        UniqueConstraint("user_id", "provider", name="uq_user_provider"),
    )
