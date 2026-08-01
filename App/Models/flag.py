from sqlalchemy import (
    Column,
    String,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
    Index,
    func
)
from sqlalchemy.orm import relationship
from App.Database.base import Base


class Flag(Base):
    __tablename__ = "flags"

    id = Column(String(50), primary_key=True)

    # Individual index
    key = Column(
        String(100),
        nullable=False,
        index=True
    )

    type = Column(
        String(20),
        nullable=False,
        default="boolean"
    )  # boolean, string, number

    default_value = Column(String(255), nullable=True)

    enabled = Column(
        Boolean,
        default=False
    )

    description = Column(Text, nullable=True)

    owner_team = Column(
        String(100),
        nullable=True
    )

    # Individual index
    environment_id = Column(
        String(50),
        ForeignKey("environments.id"),
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )

    # Relationships
    environment = relationship(
        "Environment",
        back_populates="flags"
    )

    targeting_rules = relationship(
        "TargetingRule",
        back_populates="flag"
    )

    versions = relationship(
        "FlagVersion",
        back_populates="flag"
    )

    # Composite index for fast lookup by key + environment
    __table_args__ = (
        Index(
            "idx_flag_key_env",
            "key",
            "environment_id"
        ),
    )