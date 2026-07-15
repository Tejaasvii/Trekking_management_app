from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db


# Stores information of admin, staff and trekker
class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)

    # Email must be unique for every user
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)

    password_hash = db.Column(db.String(256), nullable=False)
    contact_number = db.Column(db.String(20))

    # Decides which dashboard and permissions the user gets
    role = db.Column(db.String(20), nullable=False)

    is_active = db.Column(db.Boolean, default=True, nullable=False)

    # These fields are only used for staff members
    experience_years = db.Column(db.Integer)
    specialization = db.Column(db.String(120))

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship to access treks assigned to a staff member
    treks_assigned = db.relationship(
        "Trek", backref="assigned_staff", lazy=True,
        foreign_keys="Trek.assigned_staff_id"
    )

    # Relationship to access bookings of a trekker
    bookings = db.relationship("Booking", backref="trekker", lazy=True)

    # Hashes the password before storing it
    def set_password(self, raw_password):
        self.password_hash = generate_password_hash(raw_password)

    # Checks the entered password with the stored hash
    def check_password(self, raw_password):
        return check_password_hash(self.password_hash, raw_password)

    # Converts object into dictionary for JSON response
    def to_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "contact_number": self.contact_number,
            "role": self.role,
            "is_active": self.is_active,
            "experience_years": self.experience_years,
            "specialization": self.specialization,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }