# Trekking Management Application (TMA)

Flask + SQLite backend, Vue 3 (CDN) + Bootstrap frontend, Redis caching,
Celery for background jobs.

## 1. Install prerequisites (once)

- Python 3.10+
- Redis server running locally on port 6379
  - Mac: `brew install redis && brew services start redis`
  - Linux: `sudo apt install redis-server && sudo systemctl start redis`
  - Windows: use WSL, or install Memurai / Redis for Windows

## 2. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

python seed.py                  # creates instance/tma.db + the one Admin
```

This prints the admin login:
```
Admin account created -> email: admin@tma.com | password: Admin@123
```

## 3. Run everything (4 terminals, all inside backend/ with venv active)

**Terminal 1 — Flask (serves both API and the frontend):**
```bash
python app.py
```
Open **http://localhost:5000/** — this loads the Vue frontend directly.

**Terminal 2 — Redis (if not already running as a service):**
```bash
redis-server
```

**Terminal 3 — Celery worker (runs the CSV export + scheduled jobs when triggered):**
```bash
celery -A tasks.celery_app.celery worker --loglevel=info
```

**Terminal 4 — Celery beat (fires the daily reminder / monthly report on schedule):**
```bash
celery -A tasks.celery_app.celery beat --loglevel=info
```

> On Windows, Celery workers need the `--pool=solo` flag:
> `celery -A tasks.celery_app.celery worker --loglevel=info --pool=solo`

## 4. Try it out

1. Log in as Admin (`admin@tma.com` / `Admin@123`), role = Admin.
2. Admin → Treks → create a trek, set status to "Open".
3. Admin → Trekking Staff → create a staff account.
4. Admin → Treks → assign that staff to the trek.
5. Log out, log back in as that staff member (role = Trek Staff) to manage
   the trek (slots, status, mark completed).
6. Register a new account as User (Trekker), browse treks, book one.
7. As the trekker, go to History → "Export as CSV" to trigger the Celery
   job — the file lands in `backend/instance/exports/`.
8. To test the scheduled jobs without waiting for 8 AM / the 1st of the
   month, run them manually once from a Python shell:
   ```bash
   python -c "from tasks.jobs import send_daily_reminders, generate_monthly_report; send_daily_reminders(); generate_monthly_report()"
   ```

## 5. Configuring real email / Google Chat webhook (optional)

Edit `backend/config.py`:
- `MAIL_USERNAME` / `MAIL_PASSWORD` (use a Gmail App Password, not your real password)
- `GCHAT_WEBHOOK_URL` (from a Google Chat space → Apps & integrations → Webhooks)

Without these set, the jobs just print to the console and still save the
monthly report as an HTML file in `backend/instance/reports/`, so you can
still demo the feature without real credentials.

## 6. Notes on the model fields

The `Trek`/`Booking`/`User` fields here are written from scratch to match
the assignment's *concepts*, not copied verbatim from the spec's example
attribute list — rename/extend them further as your own project needs.

## Folder structure

```
project_TMA/
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── extensions.py
│   ├── utils.py
│   ├── seed.py
│   ├── requirements.txt
│   ├── models/ (user.py, trek.py, booking.py)
│   ├── routes/ (auth.py, admin.py, staff.py, user.py)
│   ├── tasks/ (celery_app.py, jobs.py)
│   └── instance/ (tma.db created here, plus exports/ and reports/)
└── frontend/
    ├── index.html
    └── src/ (main.js, router.js, api.js, store.js, style.css, components/)
```
