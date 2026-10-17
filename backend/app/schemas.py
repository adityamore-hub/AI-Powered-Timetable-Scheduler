
from pydantic import BaseModel, ConfigDict, EmailStr, Field


# -------------------------
# Teacher Schemas
# -------------------------

class TeacherCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    department: str = Field(min_length=2, max_length=120)


class TeacherRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    department: str
    is_active: bool


# -------------------------
# Department Schemas
# -------------------------

class DepartmentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    code: str = Field(min_length=2, max_length=20)
    description: str | None = Field(
        default=None,
        max_length=500
    )


class DepartmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    code: str
    description: str | None
    is_active: bool
