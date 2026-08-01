from App.Database.session import SessionLocal
from App.Services.evaluation_engine import evaluate_flag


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