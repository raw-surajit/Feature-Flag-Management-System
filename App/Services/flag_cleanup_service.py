from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from App.Models.flag import Flag
from App.Models.environment import Environment
from App.Models.targeting_rule import TargetingRule
from App.Models.audit_log import AuditLog


def get_flag_cleanup_candidates(
    db: Session,
    days: int = 30
):
    """
    Identify feature flags that have been fully disabled
    or fully rolled out across all environments for more
    than the specified number of days.

    No flags are deleted by this function.
    """

    cutoff_time = datetime.now(timezone.utc) - timedelta(days=days)

    environments = (
        db.query(Environment)
        .all()
    )

    if not environments:
        return []

    environment_ids = {
        environment.id
        for environment in environments
    }

    flags = (
        db.query(Flag)
        .all()
    )

    # Group flags by flag key
    flags_by_key = {}

    for flag in flags:

        if flag.key not in flags_by_key:
            flags_by_key[flag.key] = []

        flags_by_key[flag.key].append(flag)

    candidates = []

    for flag_key, flag_list in flags_by_key.items():

        # -------------------------------------------------
        # FLAG MUST EXIST IN ALL ENVIRONMENTS
        # -------------------------------------------------

        flag_environment_ids = {
            flag.environment_id
            for flag in flag_list
        }

        if not environment_ids.issubset(
            flag_environment_ids
        ):
            continue

        environment_states = []

        for flag in flag_list:

            # -------------------------------------------------
            # CHECK FULLY DISABLED
            # -------------------------------------------------

            if flag.enabled is False:

                latest_disable_log = (
                    db.query(AuditLog)
                    .filter(
                        AuditLog.flag_key == flag.key,
                        AuditLog.environment_id == flag.environment_id,
                        AuditLog.action == "disable"
                    )
                    .order_by(
                        AuditLog.timestamp.desc()
                    )
                    .first()
                )

                if latest_disable_log is None:
                    environment_states.append({
                        "environment_id": flag.environment_id,
                        "status": "fully_disabled",
                        "since": None
                    })

                else:
                    environment_states.append({
                        "environment_id": flag.environment_id,
                        "status": "fully_disabled",
                        "since": latest_disable_log.timestamp
                    })

                continue

            # -------------------------------------------------
            # CHECK FULLY ROLLED OUT
            # -------------------------------------------------

            rollout_rule = (
                db.query(TargetingRule)
                .filter(
                    TargetingRule.flag_id == flag.id,
                    TargetingRule.rollout_percentage == 100
                )
                .order_by(
                    TargetingRule.priority.asc()
                )
                .first()
            )

            if rollout_rule:

                latest_rollout_log = (
                    db.query(AuditLog)
                    .filter(
                        AuditLog.flag_key == flag.key,
                        AuditLog.environment_id == flag.environment_id,
                        AuditLog.action.in_([
                            "targeting_rule_create",
                            "targeting_rule_update"
                        ])
                    )
                    .order_by(
                        AuditLog.timestamp.desc()
                    )
                    .all()
                )

                rollout_since = None

                for log in latest_rollout_log:

                    if not log.new_state:
                        continue

                    if (
                        log.new_state.get(
                            "rollout_percentage"
                        ) == 100
                    ):
                        rollout_since = log.timestamp
                        break

                environment_states.append({
                    "environment_id": flag.environment_id,
                    "status": "fully_rolled_out",
                    "since": rollout_since
                })

            else:

                # Flag is enabled but not fully rolled out
                environment_states.append({
                    "environment_id": flag.environment_id,
                    "status": "active",
                    "since": None
                })

        # -------------------------------------------------
        # DETERMINE COMMON STATE
        # -------------------------------------------------

        statuses = {
            state["status"]
            for state in environment_states
        }

        # Every environment must have the same cleanup state
        if statuses == {"fully_disabled"}:

            cleanup_status = "fully_disabled"

        elif statuses == {"fully_rolled_out"}:

            cleanup_status = "fully_rolled_out"

        else:

            # Mixed states or active states
            continue

        # -------------------------------------------------
        # FIND WHEN THE STATE STARTED
        # -------------------------------------------------

        state_dates = [
            state["since"]
            for state in environment_states
            if state["since"] is not None
        ]

        if not state_dates:
            continue

        # The state is only valid across ALL environments
        # once the last environment entered that state.
        state_since = max(state_dates)

        if state_since is None:
            continue

        # -------------------------------------------------
        # CHECK AGE
        # -------------------------------------------------

        if state_since > cutoff_time:
            continue

        age_days = (
            datetime.now(timezone.utc) - state_since
        ).days

        candidates.append({
            "flag_key": flag_key,
            "status": cleanup_status,
            "environments": sorted(
                environment_ids
            ),
            "since": state_since,
            "age_days": age_days,
            "recommendation": "Candidate for cleanup"
        })

    return candidates