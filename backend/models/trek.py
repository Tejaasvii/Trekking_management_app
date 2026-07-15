from extensions import db

# Allowed values for validation
VALID_STATUSES = ["Pending", "Approved", "Open", "Closed", "Completed"]
VALID_DIFFICULTIES = ["Easy", "Moderate", "Hard"]


class Trek(db.Model):
    __tablename__ = "treks"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    location = db.Column(db.String(120), nullable=False)
    difficulty = db.Column(db.String(20))
    duration_days = db.Column(db.Integer)
    total_slots = db.Column(db.Integer, nullable=False, default=0)
    slots_booked = db.Column(db.Integer, nullable=False, default=0)

    # Foreign key to assign a staff member to this trek
    assigned_staff_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)

    status = db.Column(db.String(20), nullable=False, default="Pending")
    start_date = db.Column(db.Date)
    end_date = db.Column(db.Date)

    # One trek can have multiple bookings
    bookings = db.relationship("Booking", backref="trek", lazy=True)

    # Calculates available slots whenever accessed
    @property
    def slots_available(self):
        return max(self.total_slots - self.slots_booked, 0)

    # Convert Trek object into dictionary for JSON response
    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "location": self.location,
            "difficulty": self.difficulty,
            "duration_days": self.duration_days,
            "total_slots": self.total_slots,
            "slots_booked": self.slots_booked,
            "slots_available": self.slots_available,
            "status": self.status,
            "start_date": self.start_date.isoformat() if self.start_date else None,  # Convert date to string
            "end_date": self.end_date.isoformat() if self.end_date else None,
            "assigned_staff_id": self.assigned_staff_id,
            "assigned_staff_name": self.assigned_staff.full_name if self.assigned_staff else None,  # Get staff name using relationship
        }