from sqlalchemy import Column, String, JSON, ForeignKey, DateTime, func
from App.Database.base import Base

class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(String(50), primary_key=True)
    flag_key = Column(String(100), nullable=False)
    environment_id = Column(String(50), ForeignKey("environments.id"), nullable=False)
    actor = Column(String(100), nullable=False)
    action = Column(String(50), nullable=False)
    previous_state = Column(JSON, nullable=True)
    new_state = Column(JSON, nullable=True)
    diff = Column(JSON, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())