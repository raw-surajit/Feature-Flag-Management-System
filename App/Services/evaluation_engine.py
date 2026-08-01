from sqlalchemy.orm import Session
from App.Models.environment import Environment
from App.Models.flag import Flag

def evaluate_flag(
    db: Session,
    flag_key: str,
    environment_name: str,
    user_context: dict | None = None
):
    environment = (
    db.query(Environment)
    .filter(Environment.name == environment_name)
    .first()
)
    if  environment is None:
        return {
        "success": False,
        "message": "Environment not found"
    }

    flag = (
            db.query(Flag).filter( Flag.key == flag_key,
            Flag.environment_id == environment.id)
        .first()
)


    if flag is None:
        return {
            "success": False,
            "message": "Feature flag not found"
    }
    if flag.enabled:
        return {
            "success": True,
            "environment": environment.name,
            "flag": flag.key,
            "type": flag.type,
            "enabled": True,
            "value": flag.default_value,
            "user_context": user_context
        }
    return {
    "success": True,
    "environment": environment.name,
    "flag": flag.key,
    "type": flag.type,
    "enabled": False,
    "value": flag.default_value,
    "user_context": user_context
}
