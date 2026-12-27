from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str
    CORS_ORIGINS: str = "*"
    DEFAULT_BASE_URL: str = "https://yourdomain.com"
    ADMIN_TOKEN: str = "change-me-strong-token"

    R2_ACCOUNT_ID: str
    R2_ACCESS_KEY_ID: str
    R2_SECRET_ACCESS_KEY: str
    R2_BUCKET_NAME: str
    R2_PUBLIC_BASE_URL: str = ""
    R2_PRESIGN_EXPIRES: int = 3600


settings = Settings()
