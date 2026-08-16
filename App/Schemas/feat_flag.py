from pydantic import BaseModel


class FlagCreate(BaseModel):
    id: str
    key: str
    type: str = "boolean"
    default_value: str | None = None
    enabled: bool = False
    description: str | None = None
    owner_team: str | None = None
    environment_id: str


class FlagUpdate(BaseModel):
    key: str | None = None
    type: str | None = None
    default_value: str | None = None
    enabled: bool | None = None
    description: str | None = None
    owner_team: str | None = None
    environment_id: str | None = None