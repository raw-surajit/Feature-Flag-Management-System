from App.Database.session import SessionLocal

from App.Models.audit_log import AuditLog
from App.Models.flag import Flag
from App.Models.targeting_rule import TargetingRule

from App.Api.flag_routes import (
    create_flag,
    update_flag,
    create_targeting_rule,
    update_targeting_rule,
    delete_targeting_rule
)

from App.Schemas.feat_flag import (
    FlagCreate,
    FlagUpdate
)

from App.Schemas.targeting_rule import (
    TargetingRuleCreate,
    TargetingRuleUpdate
)


def cleanup_test_data(db):

    db.query(TargetingRule).filter(
        TargetingRule.id == "audit_rule_01"
    ).delete(
        synchronize_session=False
    )

    db.query(AuditLog).filter(
        AuditLog.flag_key == "audit_flag"
    ).delete(
        synchronize_session=False
    )

    db.query(Flag).filter(
        Flag.id == "audit_flag_01"
    ).delete(
        synchronize_session=False
    )

    db.commit()


def test_flag_create_audit_log():

    db = SessionLocal()

    cleanup_test_data(db)

    request = FlagCreate(
        id="audit_flag_01",
        key="audit_flag",
        type="boolean",
        default_value="false",
        enabled=False,
        description="Audit test flag",
        owner_team="backend",
        environment_id="dev"
    )

    flag = create_flag(
        request=request,
        db=db
    )

    audit = (
        db.query(AuditLog)
        .filter(
            AuditLog.flag_key == "audit_flag",
            AuditLog.action == "create"
        )
        .order_by(AuditLog.timestamp.desc())
        .first()
    )

    assert flag.key == "audit_flag"
    assert audit is not None
    assert audit.actor == "system"
    assert audit.environment_id == "dev"

    assert audit.previous_state is None
    assert audit.new_state["key"] == "audit_flag"

    assert audit.diff["key"]["old"] is None
    assert audit.diff["key"]["new"] == "audit_flag"

    db.close()


def test_flag_update_audit_log():

    db = SessionLocal()

    request = FlagUpdate(
        description="Updated description"
    )

    update_flag(
        flag_id="audit_flag_01",
        request=request,
        db=db
    )

    audit = (
        db.query(AuditLog)
        .filter(
            AuditLog.flag_key == "audit_flag",
            AuditLog.action == "update"
        )
        .order_by(AuditLog.timestamp.desc())
        .first()
    )

    assert audit is not None

    assert audit.previous_state["description"] == "Audit test flag"
    assert audit.new_state["description"] == "Updated description"

    assert audit.diff["description"]["old"] == "Audit test flag"
    assert audit.diff["description"]["new"] == "Updated description"

    db.close()


def test_flag_enable_audit_log():

    db = SessionLocal()

    request = FlagUpdate(
        enabled=True
    )

    update_flag(
        flag_id="audit_flag_01",
        request=request,
        db=db
    )

    audit = (
        db.query(AuditLog)
        .filter(
            AuditLog.flag_key == "audit_flag",
            AuditLog.action == "enable"
        )
        .order_by(AuditLog.timestamp.desc())
        .first()
    )

    assert audit is not None
    assert audit.previous_state["enabled"] is False
    assert audit.new_state["enabled"] is True

    assert audit.diff["enabled"]["old"] is False
    assert audit.diff["enabled"]["new"] is True

    db.close()


def test_flag_disable_audit_log():

    db = SessionLocal()

    request = FlagUpdate(
        enabled=False
    )

    update_flag(
        flag_id="audit_flag_01",
        request=request,
        db=db
    )

    audit = (
        db.query(AuditLog)
        .filter(
            AuditLog.flag_key == "audit_flag",
            AuditLog.action == "disable"
        )
        .order_by(AuditLog.timestamp.desc())
        .first()
    )

    assert audit is not None
    assert audit.previous_state["enabled"] is True
    assert audit.new_state["enabled"] is False

    assert audit.diff["enabled"]["old"] is True
    assert audit.diff["enabled"]["new"] is False

    db.close()


def test_targeting_rule_create_audit_log():

    db = SessionLocal()

    request = TargetingRuleCreate(
        id="audit_rule_01",
        flag_id="audit_flag_01",
        rule_type="user",
        priority=1,
        target_users=["101"],
        value="true"
    )

    create_targeting_rule(
        request=request,
        db=db
    )

    audit = (
        db.query(AuditLog)
        .filter(
            AuditLog.flag_key == "audit_flag",
            AuditLog.action == "targeting_rule_create"
        )
        .order_by(AuditLog.timestamp.desc())
        .first()
    )

    assert audit is not None
    assert audit.previous_state is None
    assert audit.new_state["id"] == "audit_rule_01"

    assert audit.diff["id"]["old"] is None
    assert audit.diff["id"]["new"] == "audit_rule_01"

    db.close()


def test_targeting_rule_update_audit_log():

    db = SessionLocal()

    request = TargetingRuleUpdate(
        priority=5
    )

    update_targeting_rule(
        rule_id="audit_rule_01",
        request=request,
        db=db
    )

    audit = (
        db.query(AuditLog)
        .filter(
            AuditLog.flag_key == "audit_flag",
            AuditLog.action == "targeting_rule_update"
        )
        .order_by(AuditLog.timestamp.desc())
        .first()
    )

    assert audit is not None

    assert audit.previous_state["priority"] == 1
    assert audit.new_state["priority"] == 5

    assert audit.diff["priority"]["old"] == 1
    assert audit.diff["priority"]["new"] == 5

    db.close()


def test_targeting_rule_delete_audit_log():

    db = SessionLocal()

    delete_targeting_rule(
        rule_id="audit_rule_01",
        db=db
    )

    audit = (
        db.query(AuditLog)
        .filter(
            AuditLog.flag_key == "audit_flag",
            AuditLog.action == "targeting_rule_delete"
        )
        .order_by(AuditLog.timestamp.desc())
        .first()
    )

    assert audit is not None

    assert audit.previous_state["id"] == "audit_rule_01"
    assert audit.new_state is None

    assert audit.diff["id"]["old"] == "audit_rule_01"
    assert audit.diff["id"]["new"] is None

    db.close()