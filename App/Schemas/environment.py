from pydantic import BaseModel


class EnvironmentCreate(BaseModel):
    id: str
    name: str
    description: str | None = None


class EnvironmentUpdate(BaseModel):
    name: str | None = None
    description: str | None = None