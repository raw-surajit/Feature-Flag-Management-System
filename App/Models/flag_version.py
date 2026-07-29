from sqlalchemy import Column, String, Integer, JSON, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from App.Database.base import Base

class FlagVersion(Base):
    __tablename__ = "flag_versions"

    id = Column(String(50), primary_key=True)
    flag_id = Column(String(50), ForeignKey("flags.id"), nullable=False)
    version_number = Column(Integer, nullable=False)
    state_snapshot = Column(JSON, nullable=False)
    created_by = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    flag = relationship("Flag", back_populates="versions")