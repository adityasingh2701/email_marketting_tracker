# Import all models so SQLAlchemy registers them
from .user import User
from .campaign import Campaign
from .email_log import EmailLog
from .tracking_event import TrackingEvent

__all__ = ["User", "Campaign", "EmailLog", "TrackingEvent"]
