"""
Tracking service — records individual open and click events (like a real tracking pixel / redirect).
"""
import json
from uuid import UUID
from sqlalchemy.orm import Session
from fastapi import HTTPException
from ..models.email_log import EmailLog
from ..models.tracking_event import TrackingEvent


def record_open(
    db: Session,
    email_log_id: UUID,
    ip_address: str = None,
    user_agent: str = None,
):
    """Record a tracking pixel open event."""
    email_log = db.query(EmailLog).filter(EmailLog.id == email_log_id).first()
    if not email_log:
        raise HTTPException(status_code=404, detail="Email log not found")

    event = TrackingEvent(
        email_log_id=email_log_id,
        event_type="open",
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def record_click(
    db: Session,
    email_log_id: UUID,
    url: str,
    ip_address: str = None,
    user_agent: str = None,
):
    """Record a link click tracking event."""
    email_log = db.query(EmailLog).filter(EmailLog.id == email_log_id).first()
    if not email_log:
        raise HTTPException(status_code=404, detail="Email log not found")

    event = TrackingEvent(
        email_log_id=email_log_id,
        event_type="click",
        metadata=json.dumps({"url": url}),
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def get_tracking_events(db: Session, email_log_id: UUID):
    """Retrieve all tracking events for a specific email log."""
    return (
        db.query(TrackingEvent)
        .filter(TrackingEvent.email_log_id == email_log_id)
        .order_by(TrackingEvent.created_at.desc())
        .all()
    )
