from sqlalchemy import Column, String, Integer, JSON, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship
from App.Database.base import Base

class TargetingRule(Base):
    __tablename__ = "targeting_rules"

    id = Column(String(50), primary_key=True)
    flag_id = Column(String(50), ForeignKey("flags.id"), nullable=False)
    rule_type = Column(String(50), nullable=False)  # 'user', 'group', 'percentage'
    priority = Column(Integer, default=0)
    target_users = Column(JSON, nullable=True)    # e.g. ["user_1", "user_2"]
    target_groups = Column(JSON, nullable=True)   # e.g. ["beta_users"]
    rollout_percentage = Column(Integer, nullable=True)
    value = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    flag = relationship("Flag", back_populates="targeting_rules")