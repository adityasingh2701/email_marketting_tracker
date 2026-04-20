"""
Tracking routes — recording and retrieving email open/click events.
These endpoints simulate what a real tracking pixel and link redirect would do.
"""
from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas.tracking import TrackingEventResponse, TrackingPixelRequest, LinkClickRequest
from ..services.tracking_service import record_open, record_click, get_tracking_events

router = APIRouter(prefix="/api/tracking", tags=["Tracking"])


@router.post("/open", response_model=TrackingEventResponse)
def track_open(
    data: TrackingPixelRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Record an email open event (tracking pixel simulation).
    In production, this would be a 1x1 transparent pixel image endpoint.
    """
    return record_open(
        db,
        email_log_id=data.email_log_id,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )


@router.post("/click", response_model=TrackingEventResponse)
def track_click(
    data: LinkClickRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Record a link click event.
    In production, this would redirect through a tracking URL before the actual link.
    """
    return record_click(
        db,
        email_log_id=data.email_log_id,
        url=data.url,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
    )


@router.get("/events/{email_log_id}", response_model=List[TrackingEventResponse])
def list_events(
    email_log_id: UUID,
    db: Session = Depends(get_db),
):
    """Get all tracking events for a specific email log."""
    return get_tracking_events(db, email_log_id=email_log_id)
