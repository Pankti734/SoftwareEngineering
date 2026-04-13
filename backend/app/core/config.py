from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", case_sensitive=False)

    app_name: str = Field(default="TripNexus API", validation_alias="APP_NAME")
    environment: str = Field(default="dev", validation_alias="ENVIRONMENT")

    mongodb_uri: str = Field(default="mongodb://localhost:27017", validation_alias="MONGODB_URI")
    mongodb_db: str = Field(default="tripnexus", validation_alias="MONGODB_DB")

    jwt_secret_key: str = Field(default="dev-only-change-me", validation_alias="JWT_SECRET_KEY")
    jwt_algorithm: str = Field(default="HS256", validation_alias="JWT_ALGORITHM")
    access_token_exp_minutes: int = Field(default=10, validation_alias="ACCESS_TOKEN_EXP_MINUTES")  # REQ-F-12

    otp_exp_minutes: int = Field(default=5, validation_alias="OTP_EXP_MINUTES")  # REQ-F-04
    max_failed_login_attempts: int = Field(default=5, validation_alias="MAX_FAILED_LOGIN_ATTEMPTS")  # REQ-NF-14
    lock_minutes: int = Field(default=15, validation_alias="LOCK_MINUTES")

    cors_origins: str = Field(default="http://localhost:5173", validation_alias="CORS_ORIGINS")

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()

