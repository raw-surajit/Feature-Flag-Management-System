from datetime import datetime, date
from uuid import uuid4

from sqlalchemy.orm import Session

from App.Cache.redis_client import redis_client
from App.Models.flag_evaluation_analytics import FlagEvaluationAnalytics


def track_evaluation(flag_id: str, environment_id: str):
    now = datetime.now()

    evaluation_date = now.strftime("%Y-%m-%d")
    evaluation_hour = now.hour

    cache_key = (
        f"analytics:{environment_id}:{flag_id}:"
        f"{evaluation_date}:{evaluation_hour}"
    )

    redis_client.incr(cache_key)


def flush_analytics_to_database(db: Session):
    keys = redis_client.keys("analytics:*")

    current_time = datetime.now()

    keys_to_delete = []

    for key in keys:
        parts = key.split(":")

        if len(parts) != 5:
            continue

        _, environment_id, flag_id, evaluation_date, evaluation_hour = parts

        evaluation_date = date.fromisoformat(evaluation_date)
        evaluation_hour = int(evaluation_hour)

        if (
            evaluation_date == current_time.date()
            and evaluation_hour == current_time.hour
        ):
            continue

        count = redis_client.get(key)

        if count is None:
            continue

        evaluation_count = int(count)

        existing_record = (
            db.query(FlagEvaluationAnalytics)
            .filter(
                FlagEvaluationAnalytics.flag_id == flag_id,
                FlagEvaluationAnalytics.environment_id == environment_id,
                FlagEvaluationAnalytics.evaluation_date == evaluation_date,
                FlagEvaluationAnalytics.evaluation_hour == evaluation_hour
            )
            .first()
        )

        if existing_record:
            existing_record.evaluation_count += evaluation_count
        else:
            analytics_record = FlagEvaluationAnalytics(
                id=str(uuid4()),
                flag_id=flag_id,
                environment_id=environment_id,
                evaluation_date=evaluation_date,
                evaluation_hour=evaluation_hour,
                evaluation_count=evaluation_count
            )

            db.add(analytics_record)

        keys_to_delete.append(key)

    db.commit()

    for key in keys_to_delete:
        redis_client.delete(key)

def get_current_analytics():

    keys = redis_client.keys("analytics:*")

    analytics = []

    for key in keys:

        parts = key.split(":")

        if len(parts) != 5:
            continue

        _, environment_id, flag_id, evaluation_date, evaluation_hour = parts

        count = redis_client.get(key)

        if count is None:
            continue

        analytics.append({
            "flag_id": flag_id,
            "environment_id": environment_id,
            "evaluation_date": evaluation_date,
            "evaluation_hour": int(evaluation_hour),
            "evaluation_count": int(count)
        })

    return analytics

if __name__ == "__main__":
    from App.Database.session import SessionLocal

    db = SessionLocal()

    try:
        flush_analytics_to_database(db)
    finally:
        db.close()