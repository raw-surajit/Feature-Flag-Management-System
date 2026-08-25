import uuid


def create_audit_log(
    db,
    flag_key,
    environment_id,
    actor,
    action,
    previous_state,
    new_state
):
    diff = {}

    if previous_state is not None and new_state is not None:

        all_keys = set(previous_state.keys()) | set(new_state.keys())

        for key in all_keys:

            old_value = previous_state.get(key)
            new_value = new_state.get(key)

            if old_value != new_value:
                diff[key] = {
                    "old": old_value,
                    "new": new_value
                }

    elif previous_state is None and new_state is not None:

        for key, value in new_state.items():
            diff[key] = {
                "old": None,
                "new": value
            }

    elif previous_state is not None and new_state is None:

        for key, value in previous_state.items():
            diff[key] = {
                "old": value,
                "new": None
            }

    from App.Models.audit_log import AuditLog

    audit_log = AuditLog(
        id=str(uuid.uuid4()),
        flag_key=flag_key,
        environment_id=environment_id,
        actor=actor,
        action=action,
        previous_state=previous_state,
        new_state=new_state,
        diff=diff
    )

    db.add(audit_log)

    return audit_log