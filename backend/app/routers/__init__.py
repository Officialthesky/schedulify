"""
API routers package.
"""

from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.availability import router as availability_router
from app.routers.appointments import router as appointments_router

__all__ = [
    "auth_router",
    "users_router",
    "availability_router",
    "appointments_router",
]
