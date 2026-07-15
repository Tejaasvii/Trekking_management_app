from datetime import datetime
from extensions import db


class Booking(db.Model):
    __tablename__ = "bookings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)   # Links this booking to a user
    trek_id = db.Column(db.Integer, db.ForeignKey("treks.id"), nullable=False)   # Links this booking to a trek

    booking_date = db.Column(db.DateTime, default=datetime.utcnow)  # Automatically stores booking time
    status = db.Column(db.String(20), nullable=False, default="Booked")
    payment_status = db.Column(db.String(20), nullable=False, default="Pending")

    # Prevents the same user from booking the same trek multiple times
    __table_args__ = (
        db.UniqueConstraint("user_id", "trek_id", name="uq_user_trek_booking"),
    )

    # Convert object into dictionary so it can be sent as JSON
    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "trek_id": self.trek_id,
            "trek_name": self.trek.name if self.trek else None,  # Get trek name using relationship
            "trek_location": self.trek.location if self.trek else None,
            "booking_date": self.booking_date.isoformat() if self.booking_date else None,  # Convert datetime to string
            "status": self.status,
            "payment_status": self.payment_status,
        }