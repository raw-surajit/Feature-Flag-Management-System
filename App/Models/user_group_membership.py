from sqlalchemy import Column, String, Index, DateTime, func
from App.Database.base import Base

class UserGroupMembership(Base):
    __tablename__ = "user_group_memberships"

    id = Column(String(50), primary_key=True)
    user_id = Column(String(100), nullable=False)
    group_name = Column(String(100), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("idx_user_group", "user_id", "group_name"),
    )