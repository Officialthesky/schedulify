"""
Timezone utilities for IST/UTC conversions.
"""

from datetime import datetime, time, date, timedelta
from zoneinfo import ZoneInfo

# Default timezone for India
IST = ZoneInfo("Asia/Kolkata")
UTC = ZoneInfo("UTC")


def to_utc(dt: datetime, tz: ZoneInfo = IST) -> datetime:
    """Convert a datetime from given timezone to UTC."""
    if dt.tzinfo is None:
        # Assume the datetime is in the given timezone
        dt = dt.replace(tzinfo=tz)
    return dt.astimezone(UTC)


def to_timezone(dt: datetime, tz: ZoneInfo = IST) -> datetime:
    """Convert a UTC datetime to given timezone."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=UTC)
    return dt.astimezone(tz)


def get_timezone(tz_name: str) -> ZoneInfo:
    """Get ZoneInfo from timezone name string."""
    try:
        return ZoneInfo(tz_name)
    except Exception:
        return IST  # Fallback to IST


def combine_date_time(d: date, t: time, tz: ZoneInfo = IST) -> datetime:
    """Combine date and time into a timezone-aware datetime."""
    naive_dt = datetime.combine(d, t)
    return naive_dt.replace(tzinfo=tz)


def now_in_timezone(tz: ZoneInfo = IST) -> datetime:
    """Get current datetime in specified timezone."""
    return datetime.now(UTC).astimezone(tz)


def format_time_ist(dt: datetime) -> str:
    """Format datetime for display in IST."""
    ist_dt = to_timezone(dt, IST)
    return ist_dt.strftime("%I:%M %p")  # e.g., "02:30 PM"


def format_date_ist(dt: datetime) -> str:
    """Format date for display in IST."""
    ist_dt = to_timezone(dt, IST)
    return ist_dt.strftime("%d %b %Y")  # e.g., "18 Jan 2026"


def format_datetime_ist(dt: datetime) -> str:
    """Format full datetime for display in IST."""
    ist_dt = to_timezone(dt, IST)
    return ist_dt.strftime("%d %b %Y at %I:%M %p")  # e.g., "18 Jan 2026 at 02:30 PM"
