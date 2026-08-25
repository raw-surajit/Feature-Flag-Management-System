from sqlalchemy import Column, String, Integer, Date, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from App.Database.base import Base


class FlagEvaluationAnalytics(Base):
    __tablename__ = "flag_evaluation_analytics"

    id = Column(String(50), primary_key=True)

    flag_id = Column(
        String(50),
        ForeignKey("flags.id"),
        nullable=False
    )

    environment_id = Column(
        String(50),
        ForeignKey("environments.id"),
        nullable=False
    )

    evaluation_date = Column(
        Date,
        nullable=False
    )

    evaluation_hour = Column(
        Integer,
        nullable=False
    )

    evaluation_count = Column(
        Integer,
        nullable=False,
        default=0
    )

    __table_args__ = (
        UniqueConstraint(
            "flag_id",
            "environment_id",
            "evaluation_date",
            "evaluation_hour",
            name="uq_flag_evaluation_hour"
        ),
    )

    flag = relationship("Flag")
    environment = relationship("Environment")