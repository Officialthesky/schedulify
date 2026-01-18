"""
Availability router: manage availability rules and get available slots.
"""

from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.availability import AvailabilityRule
from app.models.appointment import Appointment
from app.schemas.availability import (
    AvailabilityRuleCreate,
    AvailabilityRuleResponse,
    AvailabilityRuleUpdate,
    TimeSlot,
    AvailableSlotsResponse,
)
from app.utils.auth import get_current_user
from app.utils.timezone import IST, to_utc, to_timezone, combine_date_time, get_timezone, now_in_timezone

router = APIRouter(prefix="/availability", tags=["Availability"])


# === Authenticated Routes (for professionals) ===

@router.get("/rules", response_model=list[AvailabilityRuleResponse])
async def get_my_availability_rules(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get all availability rules for the current user.
    """
    result = await db.execute(
        select(AvailabilityRule)
        .where(AvailabilityRule.user_id == current_user.id)
        .order_by(AvailabilityRule.day_of_week)
    )
    return result.scalars().all()


@router.post("/rules", response_model=AvailabilityRuleResponse, status_code=status.HTTP_201_CREATED)
async def create_availability_rule(
    rule_data: AvailabilityRuleCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new availability rule.
    """
    # Check if rule already exists for this day
    result = await db.execute(
        select(AvailabilityRule).where(
            and_(
                AvailabilityRule.user_id == current_user.id,
                AvailabilityRule.day_of_week == rule_data.day_of_week
            )
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Availability rule already exists for day {rule_data.day_of_week}"
        )
    
    rule = AvailabilityRule(
        user_id=current_user.id,
        **rule_data.model_dump()
    )
    
    db.add(rule)
    await db.commit()
    await db.refresh(rule)
    
    return rule


@router.put("/rules/{rule_id}", response_model=AvailabilityRuleResponse)
async def update_availability_rule(
    rule_id: int,
    update_data: AvailabilityRuleUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update an availability rule.
    """
    result = await db.execute(
        select(AvailabilityRule).where(
            and_(
                AvailabilityRule.id == rule_id,
                AvailabilityRule.user_id == current_user.id
            )
        )
    )
    rule = result.scalar_one_or_none()
    
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Availability rule not found"
        )
    
    update_dict = update_data.model_dump(exclude_unset=True)
    for field, value in update_dict.items():
        setattr(rule, field, value)
    
    await db.commit()
    await db.refresh(rule)
    
    return rule


@router.delete("/rules/{rule_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_availability_rule(
    rule_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete an availability rule.
    """
    result = await db.execute(
        select(AvailabilityRule).where(
            and_(
                AvailabilityRule.id == rule_id,
                AvailabilityRule.user_id == current_user.id
            )
        )
    )
    rule = result.scalar_one_or_none()
    
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Availability rule not found"
        )
    
    await db.delete(rule)
    await db.commit()


# === Public Routes (for clients booking) ===

@router.get("/{username}", response_model=AvailableSlotsResponse)
async def get_available_slots(
    username: str,
    date_str: str = Query(..., alias="date", description="Date in YYYY-MM-DD format"),
    db: AsyncSession = Depends(get_db)
):
    """
    Get available time slots for a professional on a specific date.
    This is a public endpoint for clients booking appointments.
    """
    # Parse date
    try:
        target_date = date.fromisoformat(date_str)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date format. Use YYYY-MM-DD"
        )
    
    # Find user
    result = await db.execute(select(User).where(User.username == username))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user_tz = get_timezone(user.timezone)
    
    # Get availability rule for this day of week
    day_of_week = target_date.weekday()  # 0 = Monday
    result = await db.execute(
        select(AvailabilityRule).where(
            and_(
                AvailabilityRule.user_id == user.id,
                AvailabilityRule.day_of_week == day_of_week
            )
        )
    )
    rule = result.scalar_one_or_none()
    
    if not rule:
        # No availability on this day
        return AvailableSlotsResponse(
            date=date_str,
            timezone=user.timezone,
            slots=[]
        )
    
    # Check if date is within booking window
    now = now_in_timezone(user_tz)
    today = now.date()
    
    if target_date < today:
        return AvailableSlotsResponse(
            date=date_str,
            timezone=user.timezone,
            slots=[]
        )
    
    max_date = today + timedelta(days=rule.max_future_days)
    if target_date > max_date:
        return AvailableSlotsResponse(
            date=date_str,
            timezone=user.timezone,
            slots=[]
        )
    
    # Generate time slots
    slots = []
    slot_duration = timedelta(minutes=rule.slot_duration_min)
    buffer_duration = timedelta(minutes=rule.buffer_min)
    min_notice = timedelta(hours=rule.min_notice_hours)
    
    current_time = combine_date_time(target_date, rule.start_time, user_tz)
    end_time = combine_date_time(target_date, rule.end_time, user_tz)
    earliest_bookable = now + min_notice
    
    while current_time + slot_duration <= end_time:
        slot_end = current_time + slot_duration
        
        # Check if slot is bookable (after minimum notice)
        is_available = current_time >= earliest_bookable
        
        if is_available:
            slots.append(TimeSlot(
                start_time=to_utc(current_time),
                end_time=to_utc(slot_end),
                available=True
            ))
        
        current_time = slot_end + buffer_duration
    
    # Get existing appointments for this date to mark as unavailable
    day_start_utc = to_utc(combine_date_time(target_date, rule.start_time, user_tz))
    day_end_utc = to_utc(combine_date_time(target_date, rule.end_time, user_tz))
    
    result = await db.execute(
        select(Appointment).where(
            and_(
                Appointment.user_id == user.id,
                Appointment.start_time >= day_start_utc,
                Appointment.start_time < day_end_utc,
                Appointment.status.in_(["scheduled", "confirmed"])
            )
        )
    )
    existing_appointments = result.scalars().all()
    
    # Mark conflicting slots as unavailable
    for appt in existing_appointments:
        for slot in slots:
            # Check for overlap
            if slot.start_time < appt.end_time and slot.end_time > appt.start_time:
                slot.available = False
    
    return AvailableSlotsResponse(
        date=date_str,
        timezone=user.timezone,
        slots=slots
    )
