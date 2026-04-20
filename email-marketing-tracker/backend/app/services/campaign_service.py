"""
Campaign service — campaign CRUD and CSV email list upload.
"""
import csv
import io
from uuid import UUID
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException
from ..models.campaign import Campaign
from ..models.email_log import EmailLog


def create_campaign(
    db: Session, user_id: UUID, name: str, subject: str, body_template: str
) -> Campaign:
    """Create a new campaign in draft status."""
    campaign = Campaign(
        user_id=user_id,
        name=name,
        subject=subject,
        body_template=body_template,
        status="draft",
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


def get_user_campaigns(db: Session, user_id: UUID):
    """Retrieve all campaigns for a given user, newest first."""
    return (
        db.query(Campaign)
        .filter(Campaign.user_id == user_id)
        .order_by(Campaign.created_at.desc())
        .all()
    )


def get_campaign_by_id(db: Session, campaign_id: UUID, user_id: UUID):
    """Retrieve a single campaign by ID, scoped to the user."""
    campaign = (
        db.query(Campaign)
        .filter(Campaign.id == campaign_id, Campaign.user_id == user_id)
        .first()
    )
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign


async def upload_email_list(db: Session, campaign_id: UUID, file: UploadFile):
    """
    Parse a CSV file containing an 'email' column and create EmailLog
    entries for each valid email address.
    """
    content = await file.read()
    decoded = content.decode("utf-8")
    reader = csv.DictReader(io.StringIO(decoded))

    count = 0
    for row in reader:
        email = row.get("email", "").strip()
        if email:
            email_log = EmailLog(
                campaign_id=campaign_id, recipient_email=email, status="pending"
            )
            db.add(email_log)
            count += 1

    # Update total recipients on the campaign
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if campaign:
        campaign.total_recipients = count

    db.commit()
    return {"uploaded": count}
