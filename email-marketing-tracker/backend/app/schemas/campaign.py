"""
Pydantic schemas for campaign management.
"""
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from typing import Optional


class CampaignCreate(BaseModel):
    """Schema for creating a new campaign."""
    name: str
    subject: str
    body_template: str


class CampaignUpdate(BaseModel):
    """Schema for updating an existing campaign."""
    name: Optional[str] = None
    subject: Optional[str] = None
    body_template: Optional[str] = None
    status: Optional[str] = None


class CampaignResponse(BaseModel):
    """Schema for campaign response."""
    id: UUID
    user_id: UUID
    name: str
    subject: str
    body_template: str
    status: str
    total_recipients: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
