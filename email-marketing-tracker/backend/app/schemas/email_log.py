"""
Pydantic schemas for email log responses.
"""
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from typing import Optional


class EmailLogResponse(BaseModel):
    """Schema for email log response."""
    id: UUID
    campaign_id: UUID
    recipient_email: str
    status: str
    sent_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True
