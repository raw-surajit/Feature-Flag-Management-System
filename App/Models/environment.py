from sqlalchemy import Column, String, Text, DateTime, func
from sqlalchemy.orm import relationship
from App.Database.base import Base

class Environment(Base):
    __tablename__ = "environments"

    id = Column(String(50), primary_key=True)  # e.g., 'dev', 'staging', 'prod'
    name = Column(String(50), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    flags = relationship("Flag", back_populates="environment")