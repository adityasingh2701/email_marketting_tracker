"""
EmailLog model — stores individual email send records for each campaign.
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from ..database import Base


class EmailLog(Base):
    __tablename__ = "email_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    campaign_id = Column(
        UUID(as_uuid=True),
        ForeignKey("campaigns.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    recipient_email = Column(String(255), nullable=False, index=True)
    status = Column(String(20), default="pending", index=True)  # pending, sent, failed, bounced
    sent_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    campaign = relationship("Campaign", back_populates="email_logs")
    tracking_events = relationship(
        "TrackingEvent", back_populates="email_log", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<EmailLog(id={self.id}, recipient={self.recipient_email}, status={self.status})>"
