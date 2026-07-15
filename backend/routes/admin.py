from datetime import datetime
from flask import Blueprint, request, jsonify
from extensions import db, cache
from models import User, Trek, Booking
from utils import role_required

# Blueprint for all admin related routes
admin_bp = Blueprint("admin", __name__)


# Converts string date into date object
def _parse_date(value):
    if not value:
        return None
    return datetime.strptime(value, "%Y-%m-%d").date()


# Dashboard

@admin_bp.route("/dashboard", methods=["GET"])
@role_required("admin")  # Only admin can access this route
def dashboard():
    return jsonify({
        "total_treks": Trek.query.count(),
        "total_users": User.query.filter_by(role="trekker").count(),
        "total_staff": User.query.filter_by(role="staff").count(),
        "total_bookings": Booking.query.count(),
        "recent_bookings": [
            b.to_dict() for b in
            Booking.query.order_by(Booking.booking_date.desc()).limit(10).all()
        ],
    })


# Treks

@admin_bp.route("/treks", methods=["GET"])
@role_required("admin")
def list_treks():
    q = request.args.get("q", "").strip()
    query = Trek.query

    if q:
        like = f"%{q}%"
        # ilike performs case insensitive search
        query = query.filter(db.or_(Trek.name.ilike(like), Trek.location.ilike(like)))

    treks = query.order_by(Trek.id.desc()).all()
    return jsonify([t.to_dict() for t in treks])


@admin_bp.route("/treks", methods=["POST"])
@role_required("admin")
def create_trek():
    # Reads JSON data sent from frontend
    data = request.get_json(force=True) or {}

    required = ["name", "location", "total_slots"]

    # Checks if any required field is missing
    missing = [f for f in required if data.get(f) in (None, "")]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    trek = Trek(
        name=data["name"],
        location=data["location"],
        difficulty=data.get("difficulty", "Moderate"),
        duration_days=data.get("duration_days"),
        total_slots=int(data["total_slots"]),
        status=data.get("status", "Pending"),
        start_date=_parse_date(data.get("start_date")),
        end_date=_parse_date(data.get("end_date")),
    )

    db.session.add(trek)
    db.session.commit()  # Saves changes permanently
    cache.clear()  # Clears cached data after update

    return jsonify(trek.to_dict()), 201


@admin_bp.route("/treks/<int:trek_id>", methods=["PUT"])
@role_required("admin")
def update_trek(trek_id):
    # Returns 404 if trek is not found
    trek = Trek.query.get_or_404(trek_id)

    data = request.get_json(force=True) or {}

    for field in ["name", "location", "difficulty", "duration_days", "status"]:
        if field in data:
            # Updates only the fields received in request
            setattr(trek, field, data[field])

    if "total_slots" in data:
        trek.total_slots = int(data["total_slots"])

    if "start_date" in data:
        trek.start_date = _parse_date(data["start_date"])

    if "end_date" in data:
        trek.end_date = _parse_date(data["end_date"])

    db.session.commit()
    cache.clear()

    return jsonify(trek.to_dict())


@admin_bp.route("/treks/<int:trek_id>", methods=["DELETE"])
@role_required("admin")
def delete_trek(trek_id):
    trek = Trek.query.get_or_404(trek_id)

    db.session.delete(trek)
    db.session.commit()
    cache.clear()

    return jsonify({"message": "Trek deleted"})


@admin_bp.route("/treks/<int:trek_id>/assign-staff", methods=["PUT"])
@role_required("admin")
def assign_staff(trek_id):
    trek = Trek.query.get_or_404(trek_id)

    data = request.get_json(force=True) or {}
    staff_id = data.get("staff_id")

    # Finds the staff member using id
    staff = User.query.filter_by(id=staff_id, role="staff").first()

    if not staff:
        return jsonify({"error": "Staff not found"}), 404

    trek.assigned_staff_id = staff.id

    db.session.commit()
    cache.clear()

    return jsonify(trek.to_dict())


# Staff management

@admin_bp.route("/staff", methods=["GET"])
@role_required("admin")
def list_staff():
    q = request.args.get("q", "").strip()
    query = User.query.filter_by(role="staff")

    if q:
        like = f"%{q}%"
        # ilike performs case insensitive search
        query = query.filter(db.or_(User.full_name.ilike(like), User.email.ilike(like)))

    return jsonify([s.to_dict() for s in query.order_by(User.id.desc()).all()])


@admin_bp.route("/staff", methods=["POST"])
@role_required("admin")
def create_staff():
    data = request.get_json(force=True) or {}

    required = ["full_name", "email", "password"]
    missing = [f for f in required if not data.get(f)]

    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    # Prevents duplicate email registration
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already in use"}), 409

    staff = User(
        full_name=data["full_name"],
        email=data["email"],
        contact_number=data.get("contact_number"),
        role="staff",
        experience_years=data.get("experience_years"),
        specialization=data.get("specialization"),
    )

    # Stores encrypted password instead of plain text
    staff.set_password(data["password"])

    db.session.add(staff)
    db.session.commit()

    return jsonify(staff.to_dict()), 201


# Users

@admin_bp.route("/users", methods=["GET"])
@role_required("admin")
def list_users():
    q = request.args.get("q", "").strip()
    query = User.query.filter_by(role="trekker")

    if q:
        like = f"%{q}%"
        query = query.filter(db.or_(User.full_name.ilike(like), User.email.ilike(like)))

    return jsonify([u.to_dict() for u in query.order_by(User.id.desc()).all()])


@admin_bp.route("/users/<int:user_id>/toggle-block", methods=["PUT"])
@role_required("admin")
def toggle_block(user_id):
    user = User.query.get_or_404(user_id)

    if user.role == "admin":
        return jsonify({"error": "Cannot deactivate the admin account"}), 400

    # Switches active status between True and False
    user.is_active = not user.is_active

    db.session.commit()

    return jsonify(user.to_dict())


# Bookings and Reports

@admin_bp.route("/bookings", methods=["GET"])
@role_required("admin")
def all_bookings():
    bookings = Booking.query.order_by(Booking.booking_date.desc()).all()
    return jsonify([b.to_dict() for b in bookings])


@admin_bp.route("/reports/stats", methods=["GET"])
@role_required("admin")
def stats():
    # Counts bookings for each trek
    popular = (
        db.session.query(Trek.name, db.func.count(Booking.id).label("count"))
        .join(Booking, Booking.trek_id == Trek.id)
        # Groups records by trek
        .group_by(Trek.id)
        # Sorts by highest booking count
        .order_by(db.desc("count"))
        .limit(5)
        .all()
    )

    return jsonify({
        "treks_by_status": {
            status: Trek.query.filter_by(status=status).count()
            for status in ["Pending", "Approved", "Open", "Closed", "Completed"]
        },
        "popular_treks": [{"name": name, "bookings": count} for name, count in popular],
    })