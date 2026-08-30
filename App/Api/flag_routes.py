from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from App.Database.session import SessionLocal

from App.Models.flag import Flag
from App.Models.environment import Environment
from App.Models.targeting_rule import TargetingRule
from App.Models.flag_evaluation_analytics import FlagEvaluationAnalytics
from App.Models.audit_log import AuditLog

from App.Schemas.evaluation import EvaluationRequest
from App.Schemas.feat_flag import FlagCreate, FlagUpdate
from App.Schemas.targeting_rule import (
    TargetingRuleCreate,
    TargetingRuleUpdate
)
from App.Schemas.environment import (
    EnvironmentCreate,
    EnvironmentUpdate
)

from App.Services.flag_cleanup_service import (
    get_flag_cleanup_candidates
)

from App.Services.evaluation_engine import evaluate_flag
from App.Services.evaluation_analytics import get_current_analytics
from App.Services.audit_service import create_audit_log
from App.Cache.redis_client import redis_client

router = APIRouter()



# DATABASE DEPENDENCY


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()



# FLAG APIs

# GET /flags
# Get All Flags
@router.get("/flags")
def get_all_flags(
    db: Session = Depends(get_db)
):
    return db.query(Flag).all()


# POST /flags
# Create Flag
@router.post("/flags")
def create_flag(
    request: FlagCreate,
    db: Session = Depends(get_db)
):
    flag = Flag(
        **request.model_dump()
    )

    db.add(flag)
    db.flush()

    new_state = {
        "id": flag.id,
        "key": flag.key,
        "type": flag.type,
        "default_value": flag.default_value,
        "enabled": flag.enabled,
        "description": flag.description,
        "owner_team": flag.owner_team,
        "environment_id": flag.environment_id
    }

    create_audit_log(
        db=db,
        flag_key=flag.key,
        environment_id=flag.environment_id,
        actor="system",
        action="create",
        previous_state=None,
        new_state=new_state
    )

    db.commit()
    db.refresh(flag)

    return flag


# GET /flags/{flag_id}
# Get Flag
@router.get("/flags/{flag_id}")
def get_flag(
    flag_id: str,
    db: Session = Depends(get_db)
):
    flag = (
        db.query(Flag)
        .filter(Flag.id == flag_id)
        .first()
    )

    if not flag:
        raise HTTPException(
            status_code=404,
            detail="Flag not found"
        )

    return flag


# PUT /flags/{flag_id}
# Update Flag
@router.put("/flags/{flag_id}")
def update_flag(
    flag_id: str,
    request: FlagUpdate,
    db: Session = Depends(get_db)
):
    flag = (
        db.query(Flag)
        .filter(Flag.id == flag_id)
        .first()
    )

    if not flag:
        raise HTTPException(
            status_code=404,
            detail="Flag not found"
        )

    previous_state = {
        "id": flag.id,
        "key": flag.key,
        "type": flag.type,
        "default_value": flag.default_value,
        "enabled": flag.enabled,
        "description": flag.description,
        "owner_team": flag.owner_team,
        "environment_id": flag.environment_id
    }

    update_data = request.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(flag, key, value)

    db.flush()

    new_state = {
        "id": flag.id,
        "key": flag.key,
        "type": flag.type,
        "default_value": flag.default_value,
        "enabled": flag.enabled,
        "description": flag.description,
        "owner_team": flag.owner_team,
        "environment_id": flag.environment_id
    }

    action = "update"

    if previous_state["enabled"] is False and new_state["enabled"] is True:
        action = "enable"

    elif previous_state["enabled"] is True and new_state["enabled"] is False:
        action = "disable"

    create_audit_log(
        db=db,
        flag_key=flag.key,
        environment_id=flag.environment_id,
        actor="system",
        action=action,
        previous_state=previous_state,
        new_state=new_state
    )

    db.commit()

    cache_key = f"{flag.environment.name}:{flag.key}"
    redis_client.delete(cache_key)

    db.refresh(flag)

    return flag

# DELETE /flags/{flag_id}
# Delete Flag
@router.delete("/flags/{flag_id}")
def delete_flag(
    flag_id: str,
    db: Session = Depends(get_db)
):
    flag = (
        db.query(Flag)
        .filter(Flag.id == flag_id)
        .first()
    )

    if not flag:
        raise HTTPException(
            status_code=404,
            detail="Flag not found"
        )
    
    cache_key = f"{flag.environment.name}:{flag.key}"
    db.delete(flag)
    db.commit()
    redis_client.delete(cache_key)

    return {
        "success": True,
        "message": "Flag deleted successfully"
    }



# FLAG EVALUATION


# POST /evaluate
# Evaluate
@router.post("/evaluate")
def evaluate(
    request: EvaluationRequest,
    db: Session = Depends(get_db)
):
    return evaluate_flag(
        db=db,
        flag_key=request.flag_key,
        environment_name=request.environment_name,
        user_context=request.user_context
    )



# TARGETING RULE APIs


# GET /targeting-rules
# Get All Targeting Rules
@router.get("/targeting-rules")
def get_all_targeting_rules(
    db: Session = Depends(get_db)
):
    return (
        db.query(TargetingRule)
        .order_by(TargetingRule.priority.asc())
        .all()
    )


# POST /targeting-rules
# Create Targeting Rule
@router.post("/targeting-rules")
def create_targeting_rule(
    request: TargetingRuleCreate,
    db: Session = Depends(get_db)
):
    rule = TargetingRule(
        **request.model_dump()
    )

    db.add(rule)
    db.flush()

    flag = (
        db.query(Flag)
        .filter(Flag.id == rule.flag_id)
        .first()
    )

    if not flag:
        raise HTTPException(
            status_code=404,
            detail="Flag not found"
        )

    new_state = {
        "id": rule.id,
        "flag_id": rule.flag_id,
        "rule_type": rule.rule_type,
        "priority": rule.priority,
        "target_users": rule.target_users,
        "target_groups": rule.target_groups,
        "rollout_percentage": rule.rollout_percentage,
        "value": rule.value
    }

    create_audit_log(
        db=db,
        flag_key=flag.key,
        environment_id=flag.environment_id,
        actor="system",
        action="targeting_rule_create",
        previous_state=None,
        new_state=new_state
    )

    db.commit()
    db.refresh(rule)

    return rule


# GET /targeting-rules/{rule_id}
# Get Targeting Rule
@router.get("/targeting-rules/{rule_id}")
def get_targeting_rule(
    rule_id: str,
    db: Session = Depends(get_db)
):
    rule = (
        db.query(TargetingRule)
        .filter(TargetingRule.id == rule_id)
        .first()
    )

    if not rule:
        raise HTTPException(
            status_code=404,
            detail="Targeting rule not found"
        )

    return rule


# PUT /targeting-rules/{rule_id}
# Update Targeting Rule
@router.put("/targeting-rules/{rule_id}")
def update_targeting_rule(
    rule_id: str,
    request: TargetingRuleUpdate,
    db: Session = Depends(get_db)
):
    rule = (
        db.query(TargetingRule)
        .filter(TargetingRule.id == rule_id)
        .first()
    )

    if not rule:
        raise HTTPException(
            status_code=404,
            detail="Targeting rule not found"
        )

    flag = (
        db.query(Flag)
        .filter(Flag.id == rule.flag_id)
        .first()
    )

    if not flag:
        raise HTTPException(
            status_code=404,
            detail="Flag not found"
        )

    previous_state = {
        "id": rule.id,
        "flag_id": rule.flag_id,
        "rule_type": rule.rule_type,
        "priority": rule.priority,
        "target_users": rule.target_users,
        "target_groups": rule.target_groups,
        "rollout_percentage": rule.rollout_percentage,
        "value": rule.value
    }

    update_data = request.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(rule, key, value)

    db.flush()

    new_state = {
        "id": rule.id,
        "flag_id": rule.flag_id,
        "rule_type": rule.rule_type,
        "priority": rule.priority,
        "target_users": rule.target_users,
        "target_groups": rule.target_groups,
        "rollout_percentage": rule.rollout_percentage,
        "value": rule.value
    }

    create_audit_log(
        db=db,
        flag_key=flag.key,
        environment_id=flag.environment_id,
        actor="system",
        action="targeting_rule_update",
        previous_state=previous_state,
        new_state=new_state
    )

    db.commit()
    db.refresh(rule)

    return rule

# DELETE /targeting-rules/{rule_id}
# Delete Targeting Rule
@router.delete("/targeting-rules/{rule_id}")
def delete_targeting_rule(
    rule_id: str,
    db: Session = Depends(get_db)
):
    rule = (
        db.query(TargetingRule)
        .filter(TargetingRule.id == rule_id)
        .first()
    )

    if not rule:
        raise HTTPException(
            status_code=404,
            detail="Targeting rule not found"
        )

    flag = (
        db.query(Flag)
        .filter(Flag.id == rule.flag_id)
        .first()
    )

    if not flag:
        raise HTTPException(
            status_code=404,
            detail="Flag not found"
        )

    previous_state = {
        "id": rule.id,
        "flag_id": rule.flag_id,
        "rule_type": rule.rule_type,
        "priority": rule.priority,
        "target_users": rule.target_users,
        "target_groups": rule.target_groups,
        "rollout_percentage": rule.rollout_percentage,
        "value": rule.value
    }

    db.delete(rule)
    db.flush()

    create_audit_log(
        db=db,
        flag_key=flag.key,
        environment_id=flag.environment_id,
        actor="system",
        action="targeting_rule_delete",
        previous_state=previous_state,
        new_state=None
    )

    db.commit()

    return {
        "success": True,
        "message": "Targeting rule deleted successfully"
    }


# ENVIRONMENT APIs


# GET /environments
# Get All Environments
@router.get("/environments")
def get_all_environments(
    db: Session = Depends(get_db)
):
    return db.query(Environment).all()


# POST /environments
# Create Environment
@router.post("/environments")
def create_environment(
    request: EnvironmentCreate,
    db: Session = Depends(get_db)
):
    environment = Environment(
        **request.model_dump()
    )

    db.add(environment)
    db.commit()
    db.refresh(environment)

    return environment


# GET /environments/{environment_id}
# Get Environment
@router.get("/environments/{environment_id}")
def get_environment(
    environment_id: str,
    db: Session = Depends(get_db)
):
    environment = (
        db.query(Environment)
        .filter(Environment.id == environment_id)
        .first()
    )

    if not environment:
        raise HTTPException(
            status_code=404,
            detail="Environment not found"
        )

    return environment


# PUT /environments/{environment_id}
# Update Environment
@router.put("/environments/{environment_id}")
def update_environment(
    environment_id: str,
    request: EnvironmentUpdate,
    db: Session = Depends(get_db)
):
    environment = (
        db.query(Environment)
        .filter(Environment.id == environment_id)
        .first()
    )

    if not environment:
        raise HTTPException(
            status_code=404,
            detail="Environment not found"
        )

    update_data = request.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(environment, key, value)

    db.commit()
    db.refresh(environment)

    return environment


# DELETE /environments/{environment_id}
# Delete Environment
@router.delete("/environments/{environment_id}")
def delete_environment(
    environment_id: str,
    db: Session = Depends(get_db)
):
    environment = (
        db.query(Environment)
        .filter(Environment.id == environment_id)
        .first()
    )

    if not environment:
        raise HTTPException(
            status_code=404,
            detail="Environment not found"
        )

    db.delete(environment)
    db.commit()

    return {
        "success": True,
        "message": "Environment deleted successfully"
    }

# EVALUATION ANALYTICS API

# GET /analytics
# Get Flag Evaluation Analytics
@router.get("/analytics")
def get_evaluation_analytics(
    db: Session = Depends(get_db)
):

    database_analytics = (
        db.query(FlagEvaluationAnalytics)
        .order_by(
            FlagEvaluationAnalytics.evaluation_date.desc(),
            FlagEvaluationAnalytics.evaluation_hour.desc()
        )
        .all()
    )

    current_analytics = get_current_analytics()

    result = []

    for record in database_analytics:

        result.append({
            "id": record.id,
            "flag_id": record.flag_id,
            "environment_id": record.environment_id,
            "evaluation_date": str(record.evaluation_date),
            "evaluation_hour": record.evaluation_hour,
            "evaluation_count": record.evaluation_count
        })

    result.extend(current_analytics)

    return result
# AUDIT LOG API

# GET /audit-logs
# Get Audit Logs
@router.get("/audit-logs")
def get_audit_logs(
    db: Session = Depends(get_db)
):
    return (
        db.query(AuditLog)
        .order_by(AuditLog.timestamp.desc())
        .all()
    )


# FLAG CLEANUP API

# GET /flag-cleanup
# Identify flags that may be safely removed
@router.get("/flag-cleanup")
def get_flag_cleanup(
    days: int = 30,
    db: Session = Depends(get_db)
):
    if days < 1:
        raise HTTPException(
            status_code=400,
            detail="days must be greater than 0"
        )

    return get_flag_cleanup_candidates(
        db=db,
        days=days
    )