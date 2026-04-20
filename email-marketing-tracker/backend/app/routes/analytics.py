"""
Analytics routes — dashboard stats, daily/weekly breakdowns, and campaign-level analytics.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..services.auth_service import get_current_user
from ..services.analytics_service import (
    get_dashboard_stats,
    get_daily_analytics,
    get_weekly_analytics,
    get_campaign_analytics,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/dashboard")
def dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get overall dashboard statistics (total sent, rates, etc.)."""
    return get_dashboard_stats(db, user_id=current_user.id)


@router.get("/daily")
def daily(
    days: int = Query(default=30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get daily analytics for the last N days."""
    return get_daily_analytics(db, user_id=current_user.id, days=days)


@router.get("/weekly")
def weekly(
    weeks: int = Query(default=12, ge=1, le=52),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get weekly analytics for the last N weeks."""
    return get_weekly_analytics(db, user_id=current_user.id, weeks=weeks)


@router.get("/campaigns")
def campaign_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get per-campaign analytics summary."""
    return get_campaign_analytics(db, user_id=current_user.id)
