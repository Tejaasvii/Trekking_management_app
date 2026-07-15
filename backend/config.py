import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
INSTANCE_DIR = os.path.join(BASE_DIR, "instance")

# Creates required folders if they do not exist
os.makedirs(INSTANCE_DIR, exist_ok=True)
os.makedirs(os.path.join(INSTANCE_DIR, "exports"), exist_ok=True)


class Config:
    # SQLite database location
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(INSTANCE_DIR, 'tma.db')}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Secret key used for JWT authentication
    JWT_SECRET_KEY = "change-this-secret-in-production"

    # JWT token remains valid for 8 hours
    JWT_ACCESS_TOKEN_EXPIRES = 60 * 60 * 8

    # Redis cache configuration
    CACHE_TYPE = "RedisCache"
    CACHE_REDIS_HOST = "localhost"
    CACHE_REDIS_PORT = 6379
    CACHE_REDIS_DB = 0
    CACHE_DEFAULT_TIMEOUT = 60

    # Celery configuration
    CELERY_BROKER_URL = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND = "redis://localhost:6379/1"

    # Email configuration
    MAIL_SERVER = "smtp.gmail.com"
    MAIL_PORT = 587
    MAIL_USERNAME = "your-email@gmail.com"
    MAIL_PASSWORD = "your-app-password"
    ADMIN_EMAIL = "admin@tma.com"

    # Google Chat webhook
    GCHAT_WEBHOOK_URL = ""