"""
Campaign management routes — CRUD, CSV upload, send simulation, and tracking simulation.
"""
from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..schemas.campaign import CampaignCreate, CampaignResponse
from ..schemas.email_log import EmailLogResponse
from ..services.auth_service import get_current_user
from ..services.campaign_service import (
    create_campaign,
    get_user_campaigns,
    get_campaign_by_id,
    upload_email_list,
)
from ..services.email_service import simulate_send_campaign, simulate_tracking_events
from ..models.email_log import EmailLog

router = APIRouter(prefix="/api/campaigns", tags=["Campaigns"])


@router.post("/", response_model=CampaignResponse, status_code=201)
def create_new_campaign(
    data: CampaignCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new email marketing campaign."""
    return create_campaign(
        db,
        user_id=current_user.id,
        name=data.name,
        subject=data.subject,
        body_template=data.body_template,
    )


@router.get("/", response_model=List[CampaignResponse])
def list_campaigns(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all campaigns for the current user."""
    return get_user_campaigns(db, user_id=current_user.id)


@router.get("/{campaign_id}", response_model=CampaignResponse)
def get_campaign(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get details of a specific campaign."""
    return get_campaign_by_id(db, campaign_id=campaign_id, user_id=current_user.id)


@router.get("/{campaign_id}/emails", response_model=List[EmailLogResponse])
def list_campaign_emails(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all email logs for a campaign."""
    # Verify ownership
    get_campaign_by_id(db, campaign_id=campaign_id, user_id=current_user.id)
    return (
        db.query(EmailLog)
        .filter(EmailLog.campaign_id == campaign_id)
        .order_by(EmailLog.created_at.desc())
        .all()
    )


@router.post("/{campaign_id}/upload")
async def upload_csv(
    campaign_id: UUID,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload a CSV file with email recipients for a campaign."""
    # Verify ownership
    get_campaign_by_id(db, campaign_id=campaign_id, user_id=current_user.id)
    result = await upload_email_list(db, campaign_id=campaign_id, file=file)
    return result


@router.post("/{campaign_id}/send")
def send_campaign(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Simulate sending all pending emails in a campaign."""
    # Verify ownership
    get_campaign_by_id(db, campaign_id=campaign_id, user_id=current_user.id)
    return simulate_send_campaign(db, campaign_id=campaign_id)


@router.post("/{campaign_id}/simulate-tracking")
def simulate_tracking(
    campaign_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Simulate open and click tracking events for sent emails."""
    # Verify ownership
    get_campaign_by_id(db, campaign_id=campaign_id, user_id=current_user.id)
    return simulate_tracking_events(db, campaign_id=campaign_id)
