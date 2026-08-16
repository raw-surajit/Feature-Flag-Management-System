from App.Database.session import SessionLocal
from App.Services.evaluation_engine import evaluate_flag
from App.Cache.redis_client import redis_client


def test_default_value_fallback():
    db = SessionLocal()

    result = evaluate_flag(
        db=db,
        flag_key="new_dashboard",
        environment_name="Development",
        user_context=None
    )

    assert result["success"] is True
    assert result["value"] == "true"

    db.close()


def test_disabled_flag():
    db = SessionLocal()

    result = evaluate_flag(
        db=db,
        flag_key="payment_v2",
        environment_name="Development",
        user_context=None
    )

    assert result["success"] is True
    assert result["enabled"] is False

    db.close()


def test_environment_override():
    db = SessionLocal()

    result = evaluate_flag(
        db=db,
        flag_key="new_dashboard",
        environment_name="Production",
        user_context=None
    )

    assert result["success"] is True
    assert result["enabled"] is False

    db.close()


def test_empty_user_context():
    db = SessionLocal()

    result = evaluate_flag(
        db=db,
        flag_key="new_dashboard",
        environment_name="Production",
        user_context={}
    )

    assert result["environment"] == "Production"
    assert result["enabled"] is False

    db.close()

def test_user_targeting():
    db = SessionLocal()

    redis_client.delete("Development:new_dashboard")

    result = evaluate_flag(
        db=db,
        flag_key="new_dashboard",
        environment_name="Development",
        user_context={
            "user_id": "101"
        }
    )

    assert result["success"] is True
    assert result["message"] == "Matched User Targeting Rule"

    db.close()


def test_group_targeting():
    db = SessionLocal()

    redis_client.delete("Development:new_dashboard")

    result = evaluate_flag(
        db=db,
        flag_key="new_dashboard",
        environment_name="Development",
        user_context={
            "user_id": "102"
        }
    )

    assert result["success"] is True
    assert result["message"] == "Matched Group Targeting Rule"

    db.close()


def test_rollout_percentage():
    db = SessionLocal()

    redis_client.delete("Production:payment_v2")

    result = evaluate_flag(
        db=db,
        flag_key="payment_v2",
        environment_name="Production",
        user_context={
            "user_id": "104"
        }
    )

    assert result["success"] is True
    assert result["message"] == "User is in rollout percentage"

    db.close()