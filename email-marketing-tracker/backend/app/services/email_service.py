"""
Email service — simulates sending emails and generating tracking events.
Uses randomized outcomes to mimic real-world email delivery.
"""
import random
from datetime import datetime
from uuid import UUID
from sqlalchemy.orm import Session
from ..models.campaign import Campaign
from ..models.email_log import EmailLog
from ..models.tracking_event import TrackingEvent


def simulate_send_campaign(db: Session, campaign_id: UUID):
    """
    Simulate sending all pending emails in a campaign.
    Outcomes: sent (~85%), failed (~10%), bounced (~5%).
    """
    email_logs = (
        db.query(EmailLog)
        .filter(EmailLog.campaign_id == campaign_id, EmailLog.status == "pending")
        .all()
    )

    if not email_logs:
        return {"message": "No pending emails to send", "sent": 0, "failed": 0, "bounced": 0}

    sent_count = 0
    failed_count = 0
    bounced_count = 0

    for log in email_logs:
        rand = random.random()
        if rand < 0.85:
            log.status = "sent"
            log.sent_at = datetime.utcnow()
            sent_count += 1
        elif rand < 0.95:
            log.status = "failed"
            failed_count += 1
        else:
            log.status = "bounced"
            bounced_count += 1
            # Record a bounce tracking event
            bounce_event = TrackingEvent(
                email_log_id=log.id,
                event_type="bounce",
                metadata='{"reason": "mailbox_full"}',
            )
            db.add(bounce_event)

    # Mark campaign as completed
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if campaign:
        campaign.status = "completed"

    db.commit()

    return {
        "message": "Campaign emails sent (simulation)",
        "sent": sent_count,
        "failed": failed_count,
        "bounced": bounced_count,
        "total": len(email_logs),
    }


def simulate_tracking_events(db: Session, campaign_id: UUID):
    """
    Simulate open and click tracking events for already-sent emails.
    Opens: ~60% of sent emails. Clicks: ~30% of opened emails.
    """
    sent_logs = (
        db.query(EmailLog)
        .filter(EmailLog.campaign_id == campaign_id, EmailLog.status == "sent")
        .all()
    )

    open_count = 0
    click_count = 0

    for log in sent_logs:
        # Simulate opens
        if random.random() < 0.6:
            open_event = TrackingEvent(
                email_log_id=log.id,
                event_type="open",
                ip_address=f"192.168.{random.randint(1, 255)}.{random.randint(1, 255)}",
                user_agent="Mozilla/5.0 (simulated)",
            )
            db.add(open_event)
            open_count += 1

            # Simulate clicks (only if opened)
            if random.random() < 0.5:
                click_event = TrackingEvent(
                    email_log_id=log.id,
                    event_type="click",
                    metadata='{"url": "https://example.com/promo"}',
                    ip_address=f"192.168.{random.randint(1, 255)}.{random.randint(1, 255)}",
                    user_agent="Mozilla/5.0 (simulated)",
                )
                db.add(click_event)
                click_count += 1

    db.commit()

    return {
        "message": "Tracking events simulated",
        "opens": open_count,
        "clicks": click_count,
        "total_sent": len(sent_logs),
    }
