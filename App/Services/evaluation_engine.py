from sqlalchemy.orm import Session
from App.Models.environment import Environment
from App.Models.flag import Flag

from App.Models.targeting_rule import TargetingRule
from App.Models.user_group_membership import UserGroupMembership
from App.Cache.redis_client import redis_client

from App.Services.rollout_service import is_user_in_rollout
from App.Services.evaluation_analytics import track_evaluation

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

    track_evaluation(
        flag_id=flag.id,
        environment_id=environment.id
    )

    cache_key = f"{environment_name}:{flag_key}"
    cached_value = redis_client.get(cache_key)
    if cached_value is not None:
        return {
            "success": True,
            "message": "Returned from redis cache",
            "environment": environment.name,
            "flag": flag.key,
            "enabled": cached_value == "true",
            "value": flag.default_value
        }

    # USER TARGETING RULE

    if user_context:

        user_id = str(user_context.get("user_id"))

        user_rule = (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag.id,
                TargetingRule.rule_type == "user"
            )
            .first()
        )

        if (
            user_rule
            and user_rule.target_users
            and user_id in user_rule.target_users
        ):
                redis_client.set(cache_key, str(flag.default_value).lower())
                return {
                    "success": True,
                    "message": "Matched User Targeting Rule",
                    "environment": environment.name,
                    "flag": flag.key,
                    "enabled": True,
                    "value": user_rule.value,
                    "user_context": user_context
                }

        # GROUP TARGETING RULE

        if user_context:

            membership = (
                db.query(UserGroupMembership)
                .filter(UserGroupMembership.user_id == user_id)
                .first()
            )

            if membership:

                group_rule = (
                    db.query(TargetingRule)
                    .filter(
                        TargetingRule.flag_id == flag.id,
                        TargetingRule.rule_type == "group"
                    )
                .   first()
                )   

                if (
                    group_rule
                    and group_rule.target_groups
                    and membership.group_name in group_rule.target_groups
                ):
                    redis_client.set(cache_key, str(flag.default_value).lower())
                    
                    return {
                        "success": True,
                        "message": "Matched Group Targeting Rule",
                        "environment": environment.name,
                        "flag": flag.key,
                        "enabled": True,
                        "value": group_rule.value,
                        "user_context": user_context
                    }

        # PERCENTAGE ROLLOUT

        if user_context:

            user_id = str(user_context.get("user_id"))

            rollout_rule = (
                db.query(TargetingRule)
                .filter(
                    TargetingRule.flag_id == flag.id,
                    TargetingRule.rule_type == "rollout"
                )
                .order_by(TargetingRule.priority.asc())
                .first()
            )

            if rollout_rule:

                rollout_percentage = rollout_rule.rollout_percentage or 0

                if is_user_in_rollout(
                    user_id,
                    flag.key,
                    rollout_percentage
                ):
                    redis_client.set(cache_key, str(flag.default_value).lower())

                    return {
                        "success": True,
                        "message": "User is in rollout percentage",
                        "environment": environment.name,
                        "flag": flag.key,
                        "enabled": True,
                        "value": rollout_rule.value,
                        "user_context": user_context
                }
    # DEFAULT FLAG VALUE
    return {
        "success": True,
        "message": "No targeting rule matched",
        "environment": environment.name,
        "flag": flag.key,
        "enabled": flag.enabled,
        "value": flag.default_value,
        "user_context": user_context
    }
