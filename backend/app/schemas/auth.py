from pydantic import BaseModel, Field, field_validator, model_validator


def _clean_username(value: str) -> str:
    value = value.strip().lower()

    if not value.replace("_", "").replace(".", "").isalnum():
        raise ValueError(
            "Username can contain letters, numbers, dots and underscores only"
        )

    return value


def _clean_email(value: str) -> str:
    value = value.strip().lower()

    if "@" not in value or "." not in value.split("@")[-1]:
        raise ValueError("Enter a valid email address")

    return value


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=150)
    password: str = Field(min_length=8, max_length=128)
    confirm_password: str

    @field_validator("username")
    @classmethod
    def validate_username(cls, value):
        return _clean_username(value)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value):
        return _clean_email(value)

    @model_validator(mode="after")
    def validate_passwords(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")

        return self


class LoginRequest(BaseModel):
    email: str
    password: str


class UpdateProfileRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=150)

    @field_validator("username")
    @classmethod
    def validate_username(cls, value):
        return _clean_username(value)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value):
        return _clean_email(value)


class UserResponse(BaseModel):
    id: int
    full_name: str
    username: str | None = None
    email: str
    role: str
    is_active: bool

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse