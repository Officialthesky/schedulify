"""
Appointments router: create and manage bookings.
"""

from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.availability import AvailabilityRule
from app.models.appointment import Appointment
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentResponse,
    AppointmentUpdate,
    AppointmentListResponse,
)
from app.utils.auth import get_current_user
from app.utils.timezone import to_utc, to_timezone, get_timezone, now_in_timezone

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.post("", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
async def create_appointment(
    booking_data: AppointmentCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new appointment (public endpoint for clients).
    Includes double-booking prevention.
    """
    # Find the professional by username
    result = await db.execute(select(User).where(User.username == booking_data.username))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Professional not found"
        )
    
    user_tz = get_timezone(user.timezone)
    
    # Ensure start_time is timezone-aware (assume UTC if not)
    start_time = booking_data.start_time
    if start_time.tzinfo is None:
        start_time = start_time.replace(tzinfo=__import__('zoneinfo').ZoneInfo('UTC'))
    
    start_time_utc = to_utc(start_time)
    
    # Get availability rule for this day
    local_start = to_timezone(start_time_utc, user_tz)
    day_of_week = local_start.weekday()
    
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
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Professional is not available on this day"
        )
    
    # Calculate end time based on slot duration
    end_time_utc = start_time_utc + timedelta(minutes=rule.slot_duration_min)
    
    # Check minimum notice
    now = now_in_timezone(user_tz)
    min_notice = timedelta(hours=rule.min_notice_hours)
    earliest_bookable = now + min_notice
    
    if local_start < earliest_bookable:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Appointments require at least {rule.min_notice_hours} hours notice"
        )
    
    # Check if within working hours
    if local_start.time() < rule.start_time or local_start.time() >= rule.end_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Selected time is outside working hours"
        )
    
    # CRITICAL: Check for overlapping appointments (double-booking prevention)
    result = await db.execute(
        select(Appointment).where(
            and_(
                Appointment.user_id == user.id,
                Appointment.status.in_(["scheduled", "confirmed"]),
                # Overlap check: new_start < existing_end AND new_end > existing_start
                Appointment.start_time < end_time_utc,
                Appointment.end_time > start_time_utc
            )
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This time slot is no longer available"
        )
    
    # Create the appointment
    appointment = Appointment(
        user_id=user.id,
        client_name=booking_data.client_name,
        client_email=booking_data.client_email,
        client_phone=booking_data.client_phone,
        client_notes=booking_data.client_notes,
        start_time=start_time_utc,
        end_time=end_time_utc,
        status="scheduled",
    )
    
    db.add(appointment)
    
    try:
        await db.commit()
        await db.refresh(appointment)
    except Exception as e:
        await db.rollback()
        # Handle unique constraint violation (race condition)
        if "uq_user_start_time" in str(e):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This time slot is no longer available"
            )
        raise
    
    # Return with professional info
    response = AppointmentResponse.model_validate(appointment)
    response.professional_name = user.full_name
    response.professional_username = user.username
    
    return response


@router.get("", response_model=AppointmentListResponse)
async def list_my_appointments(
    status_filter: str | None = Query(None, alias="status"),
    from_date: str | None = Query(None, description="Filter from date (YYYY-MM-DD)"),
    to_date: str | None = Query(None, description="Filter to date (YYYY-MM-DD)"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List appointments for the current professional.
    """
    query = select(Appointment).where(Appointment.user_id == current_user.id)
    
    # Apply filters
    if status_filter:
        query = query.where(Appointment.status == status_filter)
    
    if from_date:
        try:
            from_dt = datetime.fromisoformat(from_date)
            query = query.where(Appointment.start_time >= from_dt)
        except ValueError:
            pass
    
    if to_date:
        try:
            to_dt = datetime.fromisoformat(to_date)
            query = query.where(Appointment.start_time <= to_dt)
        except ValueError:
            pass
    
    # Get total count
    from sqlalchemy import func
    count_result = await db.execute(
        select(func.count()).select_from(query.subquery())
    )
    total = count_result.scalar() or 0
    
    # Apply pagination and ordering
    query = query.order_by(Appointment.start_time.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)
    
    result = await db.execute(query)
    appointments = result.scalars().all()
    
    return AppointmentListResponse(
        appointments=[AppointmentResponse.model_validate(a) for a in appointments],
        total=total,
        page=page,
        page_size=page_size
    )


@router.get("/upcoming", response_model=list[AppointmentResponse])
async def get_upcoming_appointments(
    limit: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get upcoming appointments for the current professional.
    """
    now = datetime.utcnow()
    
    result = await db.execute(
        select(Appointment)
        .where(
            and_(
                Appointment.user_id == current_user.id,
                Appointment.start_time >= now,
                Appointment.status.in_(["scheduled", "confirmed"])
            )
        )
        .order_by(Appointment.start_time)
        .limit(limit)
    )
    
    appointments = result.scalars().all()
    return [AppointmentResponse.model_validate(a) for a in appointments]


@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get a specific appointment.
    """
    result = await db.execute(
        select(Appointment).where(
            and_(
                Appointment.id == appointment_id,
                Appointment.user_id == current_user.id
            )
        )
    )
    appointment = result.scalar_one_or_none()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found"
        )
    
    return AppointmentResponse.model_validate(appointment)


@router.put("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: int,
    update_data: AppointmentUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update an appointment (e.g., change status).
    """
    result = await db.execute(
        select(Appointment).where(
            and_(
                Appointment.id == appointment_id,
                Appointment.user_id == current_user.id
            )
        )
    )
    appointment = result.scalar_one_or_none()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found"
        )
    
    update_dict = update_data.model_dump(exclude_unset=True)
    for field, value in update_dict.items():
        setattr(appointment, field, value)
    
    await db.commit()
    await db.refresh(appointment)
    
    return AppointmentResponse.model_validate(appointment)


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def cancel_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Cancel an appointment.
    """
    result = await db.execute(
        select(Appointment).where(
            and_(
                Appointment.id == appointment_id,
                Appointment.user_id == current_user.id
            )
        )
    )
    appointment = result.scalar_one_or_none()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found"
        )
    
    appointment.status = "canceled"
    await db.commit()
