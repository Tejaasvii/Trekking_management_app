from app import create_app
from extensions import db
from models import User

app = create_app()

# Creates database tables
with app.app_context():
    db.create_all()

    # Creates admin account only if it does not exist
    if not User.query.filter_by(role="admin").first():
        admin = User(
            full_name="System Admin",
            email="admin@tma.com",
            contact_number="9999999999",
            role="admin",
            is_active=True,
        )

        # Hashes the password before saving
        admin.set_password("Admin@123")

        db.session.add(admin)
        db.session.commit()

        print("Database created.")
        print("Admin account created")
        print("Email: admin@tma.com")
        print("Password: Admin@123")
    else:
        print("Admin account already exists.")