import uuid
from datetime import datetime

from sqlmodel import Field, SQLModel


class Record(SQLModel, table=True):
    __tablename__ = "record"

    id: int | None = Field(default=None, primary_key=True)
    type: str
    parent_id: int | None = Field(default=None)
    user_id: uuid.UUID = Field(foreign_key="user.id")
    data: str = "{}"
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
