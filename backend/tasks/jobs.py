import csv
import io
import os
import smtplib
import requests
from datetime import date, timedelta
from email.mime.text import MIMEText

from tasks.celery_app import celery
from app import create_app
from extensions import db
from models import Trek, Booking, User

# Creates the Flask app so Celery tasks can access the database
flask_app = create_app()


# Sends an email using SMTP
def _send_email(to_address, subject, html_body):
    cfg = flask_app.config

    # Skips sending email if mail is not configured
    if not cfg.get("MAIL_USERNAME") or "your-email" in cfg.get("MAIL_USERNAME", ""):
        print(f"[MAIL not configured] Would send to {to_address}: {subject}")
        return

    msg = MIMEText(html_body, "html")
    msg["Subject"] = subject
    msg["From"] = cfg["MAIL_USERNAME"]
    msg["To"] = to_address

    with smtplib.SMTP(cfg["MAIL_SERVER"], cfg["MAIL_PORT"]) as server:
        server.starttls()  # Starts a secure connection
        server.login(cfg["MAIL_USERNAME"], cfg["MAIL_PASSWORD"])
        server.sendmail(cfg["MAIL_USERNAME"], [to_address], msg.as_string())


# Sends notification to Google Chat
def _send_gchat(message):
    webhook = flask_app.config.get("GCHAT_WEBHOOK_URL")

    # Skips if webhook is not configured
    if not webhook:
        print(f"[G-Chat webhook not configured] Would send: {message}")
        return

    try:
        requests.post(webhook, json={"text": message}, timeout=10)
    except Exception as e:
        print(f"G-Chat webhook failed: {e}")


@celery.task(name="tasks.jobs.send_daily_reminders")
def send_daily_reminders():
    with flask_app.app_context():  # Gives Celery access to Flask app resources

        tomorrow = date.today() + timedelta(days=1)

        # Finds treks starting tomorrow
        upcoming_treks = Trek.query.filter(Trek.start_date == tomorrow).all()

        sent = 0

        for trek in upcoming_treks:
            bookings = Booking.query.filter_by(
                trek_id=trek.id,
                status="Booked"
            ).all()

            for b in bookings:
                user = User.query.get(b.user_id)

                if not user:
                    continue

                body = (
                    f"<p>Hi {user.full_name},</p>"
                    f"<p>Reminder: your trek <b>{trek.name}</b> in {trek.location} "
                    f"starts tomorrow ({trek.start_date}). Duration: {trek.duration_days} days.</p>"
                    f"<p>Please make sure you're packed and ready!</p>"
                )

                _send_email(
                    user.email,
                    f"Reminder: {trek.name} starts tomorrow",
                    body,
                )

                _send_gchat(
                    f"Reminder sent to {user.full_name} for {trek.name} (starts {trek.start_date})"
                )

                sent += 1

        return f"Sent {sent} reminder(s) for {len(upcoming_treks)} trek(s) starting {tomorrow}."


@celery.task(name="tasks.jobs.generate_monthly_report")
def generate_monthly_report():
    with flask_app.app_context():

        completed = Trek.query.filter_by(status="Completed").all()

        total_treks = len(completed)
        total_participants = sum(t.slots_booked for t in completed)

        # Counts bookings for each trek
        popular = (
            db.session.query(Trek.name, db.func.count(Booking.id).label("cnt"))
            .join(Booking, Booking.trek_id == Trek.id)
            .group_by(Trek.id)
            .order_by(db.desc("cnt"))
            .limit(5)
            .all()
        )

        popular_rows = "".join(
            f"<tr><td>{name}</td><td>{cnt}</td></tr>"
            for name, cnt in popular
        )

        html = f"""
        <html><body>
        <h2>Monthly Trekking Activity Report</h2>
        <p>Treks conducted (completed): <b>{total_treks}</b></p>
        <p>Total participants: <b>{total_participants}</b></p>
        <h3>Most popular treks</h3>
        <table border="1" cellpadding="6" cellspacing="0">
            <tr><th>Trek</th><th>Bookings</th></tr>
            {popular_rows if popular_rows else '<tr><td colspan="2">No data yet</td></tr>'}
        </table>
        </body></html>
        """

        admin_email = flask_app.config.get("ADMIN_EMAIL", "admin@tma.com")

        _send_email(admin_email, "Monthly Trekking Activity Report", html)

        # Saves a copy of the report locally
        reports_dir = os.path.join(
            os.path.dirname(__file__),
            "..",
            "instance",
            "reports"
        )

        os.makedirs(reports_dir, exist_ok=True)

        filename = f"monthly_report_{date.today().isoformat()}.html"

        with open(os.path.join(reports_dir, filename), "w") as f:
            f.write(html)

        return f"Report generated: {filename}"


@celery.task(name="tasks.jobs.export_booking_history")
def export_booking_history(user_id):
    with flask_app.app_context():

        # Gets booking history of the logged in user
        bookings = Booking.query.filter_by(user_id=user_id).order_by(
            Booking.booking_date.desc()
        ).all()

        output = io.StringIO()
        writer = csv.writer(output)

        # Writes CSV column names
        writer.writerow([
            "User ID",
            "Trek Name",
            "Location",
            "Booking Status",
            "Booking Date"
        ])

        for b in bookings:
            trek = Trek.query.get(b.trek_id)

            writer.writerow([
                user_id,
                trek.name if trek else "",
                trek.location if trek else "",
                b.status,
                b.booking_date.isoformat() if b.booking_date else "",
            ])

        # Creates exports folder if it does not exist
        exports_dir = os.path.join(
            os.path.dirname(__file__),
            "..",
            "instance",
            "exports"
        )

        os.makedirs(exports_dir, exist_ok=True)

        filename = f"booking_history_user_{user_id}.csv"
        filepath = os.path.join(exports_dir, filename)

        with open(filepath, "w", newline="") as f:
            f.write(output.getvalue())

        return {
            "filename": filename,
            "rows": len(bookings)
        }