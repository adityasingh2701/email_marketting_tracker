"""
Pydantic schemas for analytics and dashboard statistics.
"""
from pydantic import BaseModel
from datetime import date
from uuid import UUID


class DashboardStats(BaseModel):
    """Overall dashboard statistics."""
    total_emails_sent: int
    open_rate: float
    click_rate: float
    bounce_rate: float


class DailyAnalytics(BaseModel):
    """Daily analytics breakdown."""
    date: date
    emails_sent: int
    opens: int
    clicks: int
    bounces: int


class CampaignAnalytics(BaseModel):
    """Per-campaign analytics summary."""
    campaign_id: str
    campaign_name: str
    total_sent: int
    total_opens: int
    total_clicks: int
    total_bounces: int
    open_rate: float
    click_rate: float
    bounce_rate: float
