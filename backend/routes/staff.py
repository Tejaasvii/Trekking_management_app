from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity
from extensions import db, cache
from models import Trek, Booking, User
from utils import role_required

# Blueprint for staff related routes
staff_bp = Blueprint("staff", __name__)


@staff_bp.route("/dashboard", methods=["GET"])
@role_required("staff")  # Only staff can access this route
def dashboard():
    # Gets logged in staff id from JWT
    staff_id = int(get_jwt_identity())

    # Fetches treks assigned to the staff
    treks = Trek.query.filter_by(assigned_staff_id=staff_id).all()

    total_participants = sum(t.slots_booked for t in treks)
    ongoing = sum(1 for t in treks if t.status == "Open")

    return jsonify({
        "assigned_treks_count": len(treks),
        "total_participants": total_participants,
        "ongoing_treks": ongoing,
        "treks": [t.to_dict() for t in treks],
    })


@staff_bp.route("/treks/<int:trek_id>", methods=["PUT"])
@role_required("staff")
def update_trek(trek_id):
    staff_id = int(get_jwt_identity())

    # Returns 404 if trek is not found
    trek = Trek.query.get_or_404(trek_id)

    # Ensures staff can update only assigned treks
    if trek.assigned_staff_id != staff_id:
        return jsonify({"error": "This trek is not assigned to you"}), 403

    data = request.get_json(force=True) or {}

    if "total_slots" in data:
        new_total = int(data["total_slots"])

        # Prevents reducing slots below booked participants
        if new_total < trek.slots_booked:
            return jsonify({"error": "Cannot set slots below number already booked"}), 400

        trek.total_slots = new_total

    if "status" in data:
        trek.status = data["status"]

    db.session.commit()
    cache.clear()  # Clears cached data after update

    return jsonify(trek.to_dict())


@staff_bp.route("/treks/<int:trek_id>/participants", methods=["GET"])
@role_required("staff")
def participants(trek_id):
    staff_id = int(get_jwt_identity())
    trek = Trek.query.get_or_404(trek_id)

    # Ensures staff can view only assigned treks
    if trek.assigned_staff_id != staff_id:
        return jsonify({"error": "This trek is not assigned to you"}), 403

    bookings = Booking.query.filter_by(trek_id=trek_id).all()

    result = []

    # Adds participant details with booking information
    for b in bookings:
        user = User.query.get(b.user_id)

        result.append({
            **b.to_dict(),
            "user_name": user.full_name if user else None,
            "user_contact": user.contact_number if user else None,
        })

    return jsonify(result)


@staff_bp.route("/treks/<int:trek_id>/complete", methods=["PUT"])
@role_required("staff")
def mark_completed(trek_id):
    staff_id = int(get_jwt_identity())
    trek = Trek.query.get_or_404(trek_id)

    # Ensures staff can complete only assigned treks
    if trek.assigned_staff_id != staff_id:
        return jsonify({"error": "This trek is not assigned to you"}), 403

    trek.status = "Completed"

    # Marks all booked participants as completed
    for b in Booking.query.filter_by(trek_id=trek_id, status="Booked").all():
        b.status = "Completed"

    db.session.commit()
    cache.clear()

    return jsonify(trek.to_dict())