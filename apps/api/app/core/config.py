import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    # Supabase (reemplaza la conexión directa PostgreSQL/SQLAlchemy)
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: str
    SUPABASE_SERVICE_ROLE_KEY: str

    # Seguridad y Cumplimiento (ISO 27001 / LFPDPPP)
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = Field(default="HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=15)
    ENCRYPTION_KEY: str

    #Redis local
    REDIS_URL: str

    # Stripe
    STRIPE_SECRET_KEY: str = Field(default="")
    STRIPE_WEBHOOK_SECRET: str = Field(default="")

    # Zernio
    ZERNIO_API_KEY: str = Field(default="")
    ZERNIO_WHATSAPP_ACCOUNT_ID: str = Field(default="")
    ZERNIO_PROFILE_ID: str = Field(default="")

    # Google Maps
    GOOGLE_MAPS_API_KEY: str = Field(default="")
    ORIGIN_LATITUDE: float = Field(default=19.46231)
    ORIGIN_LONGITUDE: float = Field(default=-99.13054)

    # Resend
    RESEND_API_KEY: str = Field(default="")
    EMAIL_FROM: str = Field(default="no-reply@capital.com")

    # Configuración de entornos y archivos
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()