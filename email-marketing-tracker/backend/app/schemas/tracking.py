"""
Pydantic schemas for tracking events.
"""
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from typing import Optional


class TrackingEventResponse(BaseModel):
    """Schema for tracking event response."""
    id: UUID
    email_log_id: UUID
    event_type: str
    metadata: Optional[str] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class TrackingPixelRequest(BaseModel):
    """Schema for simulating a tracking pixel open."""
    email_log_id: UUID


class LinkClickRequest(BaseModel):
    """Schema for recording a link click."""
    email_log_id: UUID
    url: str
