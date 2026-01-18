"""
Payment Pydantic schemas.
"""

from pydantic import BaseModel, Field


class PaymentOrderCreate(BaseModel):
    """Schema for creating a Razorpay order."""
    appointment_id: int
    amount: int = Field(..., gt=0)  # Amount in paise (₹100 = 10000)


class PaymentOrderResponse(BaseModel):
    """Response with Razorpay order details for frontend checkout."""
    order_id: str
    amount: int
    currency: str = "INR"
    key_id: str  # Razorpay public key for frontend


class PaymentVerify(BaseModel):
    """Schema for verifying payment after completion."""
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


class PaymentWebhookEvent(BaseModel):
    """Schema for Razorpay webhook event."""
    event: str
    payload: dict
