"""
TrackingEvent model — stores open, click, and bounce events for email logs.
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from ..database import Base


class TrackingEvent(Base):
    __tablename__ = "tracking_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email_log_id = Column(
        UUID(as_uuid=True),
        ForeignKey("email_logs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    event_type = Column(String(20), nullable=False, index=True)  # open, click, bounce
    event_metadata = Column("metadata", Text, nullable=True)  # JSON string (e.g. {"url": "..."})
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    email_log = relationship("EmailLog", back_populates="tracking_events")

    def __repr__(self):
        return f"<TrackingEvent(id={self.id}, type={self.event_type})>"
