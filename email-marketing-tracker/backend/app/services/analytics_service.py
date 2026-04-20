"""
Analytics service — optimized SQL aggregation queries for dashboard stats,
daily/weekly breakdowns, and per-campaign analytics.
"""
from uuid import UUID
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from ..models.campaign import Campaign
from ..models.email_log import EmailLog
from ..models.tracking_event import TrackingEvent


def get_dashboard_stats(db: Session, user_id: UUID) -> dict:
    """
    Get overall dashboard statistics for a user:
    total emails sent, open rate, click rate, bounce rate.
    Uses subquery for campaign filtering + aggregate counts.
    """
    # Subquery: all campaign IDs for this user
    campaign_ids = (
        db.query(Campaign.id).filter(Campaign.user_id == user_id).subquery()
    )

    # Total emails with any status
    total_all = (
        db.query(func.count(EmailLog.id))
        .filter(EmailLog.campaign_id.in_(campaign_ids))
        .scalar()
        or 0
    )

    # Total successfully sent emails
    total_sent = (
        db.query(func.count(EmailLog.id))
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            EmailLog.status == "sent",
        )
        .scalar()
        or 0
    )

    # Total open events
    total_opens = (
        db.query(func.count(TrackingEvent.id))
        .join(EmailLog)
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            TrackingEvent.event_type == "open",
        )
        .scalar()
        or 0
    )

    # Total click events
    total_clicks = (
        db.query(func.count(TrackingEvent.id))
        .join(EmailLog)
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            TrackingEvent.event_type == "click",
        )
        .scalar()
        or 0
    )

    # Total bounced emails
    total_bounces = (
        db.query(func.count(EmailLog.id))
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            EmailLog.status == "bounced",
        )
        .scalar()
        or 0
    )

    open_rate = (total_opens / total_sent * 100) if total_sent > 0 else 0
    click_rate = (total_clicks / total_sent * 100) if total_sent > 0 else 0
    bounce_rate = (total_bounces / total_all * 100) if total_all > 0 else 0

    return {
        "total_emails_sent": total_sent,
        "open_rate": round(open_rate, 2),
        "click_rate": round(click_rate, 2),
        "bounce_rate": round(bounce_rate, 2),
    }


def get_daily_analytics(db: Session, user_id: UUID, days: int = 30) -> list:
    """
    Get daily analytics for the last N days.
    Groups email sends, opens, and clicks by date using SQL DATE casting.
    """
    campaign_ids = (
        db.query(Campaign.id).filter(Campaign.user_id == user_id).subquery()
    )
    start_date = datetime.utcnow() - timedelta(days=days)

    # Daily sent counts
    daily_sent = (
        db.query(
            cast(EmailLog.sent_at, Date).label("date"),
            func.count(EmailLog.id).label("count"),
        )
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            EmailLog.status == "sent",
            EmailLog.sent_at >= start_date,
        )
        .group_by(cast(EmailLog.sent_at, Date))
        .all()
    )

    # Daily open events
    daily_opens = (
        db.query(
            cast(TrackingEvent.created_at, Date).label("date"),
            func.count(TrackingEvent.id).label("count"),
        )
        .join(EmailLog)
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            TrackingEvent.event_type == "open",
            TrackingEvent.created_at >= start_date,
        )
        .group_by(cast(TrackingEvent.created_at, Date))
        .all()
    )

    # Daily click events
    daily_clicks = (
        db.query(
            cast(TrackingEvent.created_at, Date).label("date"),
            func.count(TrackingEvent.id).label("count"),
        )
        .join(EmailLog)
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            TrackingEvent.event_type == "click",
            TrackingEvent.created_at >= start_date,
        )
        .group_by(cast(TrackingEvent.created_at, Date))
        .all()
    )

    # Merge into a date-keyed dictionary
    result = {}
    for row in daily_sent:
        d = str(row.date)
        result.setdefault(d, {"date": d, "emails_sent": 0, "opens": 0, "clicks": 0, "bounces": 0})
        result[d]["emails_sent"] = row.count

    for row in daily_opens:
        d = str(row.date)
        result.setdefault(d, {"date": d, "emails_sent": 0, "opens": 0, "clicks": 0, "bounces": 0})
        result[d]["opens"] = row.count

    for row in daily_clicks:
        d = str(row.date)
        result.setdefault(d, {"date": d, "emails_sent": 0, "opens": 0, "clicks": 0, "bounces": 0})
        result[d]["clicks"] = row.count

    return sorted(result.values(), key=lambda x: x["date"])


def get_weekly_analytics(db: Session, user_id: UUID, weeks: int = 12) -> list:
    """
    Get weekly analytics for the last N weeks.
    Uses PostgreSQL date_trunc('week', ...) for grouping.
    """
    campaign_ids = (
        db.query(Campaign.id).filter(Campaign.user_id == user_id).subquery()
    )
    start_date = datetime.utcnow() - timedelta(weeks=weeks)

    weekly_sent = (
        db.query(
            func.date_trunc("week", EmailLog.sent_at).label("week"),
            func.count(EmailLog.id).label("count"),
        )
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            EmailLog.status == "sent",
            EmailLog.sent_at >= start_date,
        )
        .group_by(func.date_trunc("week", EmailLog.sent_at))
        .all()
    )

    weekly_opens = (
        db.query(
            func.date_trunc("week", TrackingEvent.created_at).label("week"),
            func.count(TrackingEvent.id).label("count"),
        )
        .join(EmailLog)
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            TrackingEvent.event_type == "open",
            TrackingEvent.created_at >= start_date,
        )
        .group_by(func.date_trunc("week", TrackingEvent.created_at))
        .all()
    )

    weekly_clicks = (
        db.query(
            func.date_trunc("week", TrackingEvent.created_at).label("week"),
            func.count(TrackingEvent.id).label("count"),
        )
        .join(EmailLog)
        .filter(
            EmailLog.campaign_id.in_(campaign_ids),
            TrackingEvent.event_type == "click",
            TrackingEvent.created_at >= start_date,
        )
        .group_by(func.date_trunc("week", TrackingEvent.created_at))
        .all()
    )

    result = {}
    for row in weekly_sent:
        w = str(row.week.date()) if row.week else "unknown"
        result.setdefault(w, {"week": w, "emails_sent": 0, "opens": 0, "clicks": 0})
        result[w]["emails_sent"] = row.count

    for row in weekly_opens:
        w = str(row.week.date()) if row.week else "unknown"
        result.setdefault(w, {"week": w, "emails_sent": 0, "opens": 0, "clicks": 0})
        result[w]["opens"] = row.count

    for row in weekly_clicks:
        w = str(row.week.date()) if row.week else "unknown"
        result.setdefault(w, {"week": w, "emails_sent": 0, "opens": 0, "clicks": 0})
        result[w]["clicks"] = row.count

    return sorted(result.values(), key=lambda x: x["week"])


def get_campaign_analytics(db: Session, user_id: UUID) -> list:
    """
    Get analytics summary per campaign — totals and rates for each campaign
    owned by the user.
    """
    campaigns = db.query(Campaign).filter(Campaign.user_id == user_id).all()

    results = []
    for campaign in campaigns:
        total_all = (
            db.query(func.count(EmailLog.id))
            .filter(EmailLog.campaign_id == campaign.id)
            .scalar()
            or 0
        )

        total_sent = (
            db.query(func.count(EmailLog.id))
            .filter(EmailLog.campaign_id == campaign.id, EmailLog.status == "sent")
            .scalar()
            or 0
        )

        total_opens = (
            db.query(func.count(TrackingEvent.id))
            .join(EmailLog)
            .filter(
                EmailLog.campaign_id == campaign.id,
                TrackingEvent.event_type == "open",
            )
            .scalar()
            or 0
        )

        total_clicks = (
            db.query(func.count(TrackingEvent.id))
            .join(EmailLog)
            .filter(
                EmailLog.campaign_id == campaign.id,
                TrackingEvent.event_type == "click",
            )
            .scalar()
            or 0
        )

        total_bounces = (
            db.query(func.count(EmailLog.id))
            .filter(
                EmailLog.campaign_id == campaign.id, EmailLog.status == "bounced"
            )
            .scalar()
            or 0
        )

        open_rate = (total_opens / total_sent * 100) if total_sent > 0 else 0
        click_rate = (total_clicks / total_sent * 100) if total_sent > 0 else 0
        bounce_rate = (total_bounces / total_all * 100) if total_all > 0 else 0

        results.append(
            {
                "campaign_id": str(campaign.id),
                "campaign_name": campaign.name,
                "total_sent": total_sent,
                "total_opens": total_opens,
                "total_clicks": total_clicks,
                "total_bounces": total_bounces,
                "open_rate": round(open_rate, 2),
                "click_rate": round(click_rate, 2),
                "bounce_rate": round(bounce_rate, 2),
            }
        )

    return results
