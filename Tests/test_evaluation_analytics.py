from datetime import datetime, timedelta

from App.Database.session import SessionLocal
from App.Cache.redis_client import redis_client
from App.Services.evaluation_analytics import flush_analytics_to_database


def test_flush_analytics_to_database():
    db = SessionLocal()

    now = datetime.now()

    completed_time = now - timedelta(hours=1)

    completed_date = completed_time.strftime("%Y-%m-%d")
    completed_hour = completed_time.hour

    current_date = now.strftime("%Y-%m-%d")
    current_hour = now.hour

    completed_key = (
        f"analytics:dev:flag4:"
        f"{completed_date}:{completed_hour}"
    )

    current_key = (
        f"analytics:dev:flag4:"
        f"{current_date}:{current_hour}"
    )

    redis_client.set(completed_key, 5)
    redis_client.set(current_key, 10)

    try:
        flush_analytics_to_database(db)

        assert redis_client.get(completed_key) is None

        assert redis_client.get(current_key) == "10"

    finally:
        redis_client.delete(completed_key)
        redis_client.delete(current_key)
        db.close()