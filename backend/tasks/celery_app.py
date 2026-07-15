from celery import Celery
from celery.schedules import crontab
from config import Config

# Creates the Celery application
celery = Celery(
    "tma",
    broker=Config.CELERY_BROKER_URL,
    backend=Config.CELERY_RESULT_BACKEND,
    include=["tasks.jobs"],  # Loads background tasks from this file
)

# Sets timezone for scheduled tasks
celery.conf.update(
    timezone="Asia/Kolkata",
    enable_utc=True,
)

# Defines automatic scheduled tasks
celery.conf.beat_schedule = {
    "daily-trek-reminders": {
        "task": "tasks.jobs.send_daily_reminders",
        # Runs every day at 8:00 AM
        "schedule": crontab(hour=8, minute=0),
    },
    "monthly-admin-report": {
        "task": "tasks.jobs.generate_monthly_report",
        # Runs on the first day of every month at 6:00 AM
        "schedule": crontab(day_of_month=1, hour=6, minute=0),
    },
}