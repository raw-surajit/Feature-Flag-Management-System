from pydantic import BaseModel


class TargetingRuleCreate(BaseModel):
    id: str
    flag_id: str
    rule_type: str
    priority: int = 0
    target_users: list[str] | None = None
    target_groups: list[str] | None = None
    rollout_percentage: int | None = None
    value: str


class TargetingRuleUpdate(BaseModel):
    rule_type: str | None = None
    priority: int | None = None
    target_users: list[str] | None = None
    target_groups: list[str] | None = None
    rollout_percentage: int | None = None
    value: str | None = None