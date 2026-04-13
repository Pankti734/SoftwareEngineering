from pydantic import BaseModel, EmailStr, Field


class RegisterIn(BaseModel):
    email: EmailStr | None = None
    mobile: str | None = None
    password: str = Field(..., min_length=6)
    name: str | None = None


class VerifyOtpIn(BaseModel):
    email: EmailStr | None = None
    mobile: str | None = None
    otp: str = Field(..., min_length=4, max_length=8)
    purpose: str = "verify_account"


class LoginIn(BaseModel):
    identifier: str  # email or mobile
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ForgotPasswordIn(BaseModel):
    identifier: str  # email or mobile


class ResetPasswordIn(BaseModel):
    identifier: str  # email or mobile
    otp: str
    new_password: str = Field(..., min_length=6)

