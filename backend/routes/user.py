from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity
from extensions import db, cache
from models import User, Trek, Booking
from utils import role_required

# Blueprint for trekker related routes
user_bp = Blueprint("user", __name__)


@user_bp.route("/dashboard", methods=["GET"])
@role_required("trekker")  # Only trekkers can access this route
def dashboard():
    # Gets logged in user id from JWT
    user_id = int(get_jwt_identity())

    bookings = Booking.query.filter_by(user_id=user_id).all()
    booked_treks = [b.to_dict() for b in bookings]

    available_count = Trek.query.filter_by(status="Open").count()

    return jsonify({
        "available_treks_count": available_count,
        "my_bookings": booked_treks,
    })


@user_bp.route("/treks", methods=["GET"])
# Stores the response in cache for 60 seconds
@cache.cached(timeout=60, query_string=True)
def browse_treks():
    difficulty = request.args.get("difficulty")
    location = request.args.get("location")
    q = request.args.get("q", "").strip()

    query = Trek.query.filter_by(status="Open")

    if difficulty:
        query = query.filter(Trek.difficulty == difficulty)

    if location:
        # Performs case insensitive search
        query = query.filter(Trek.location.ilike(f"%{location}%"))

    if q:
        query = query.filter(Trek.name.ilike(f"%{q}%"))

    # Sorts treks by earliest start date
    treks = query.order_by(Trek.start_date.asc()).all()

    return jsonify([t.to_dict() for t in treks])


@user_bp.route("/treks/<int:trek_id>/book", methods=["POST"])
@role_required("trekker")
def book_trek(trek_id):
    # Gets logged in user id from JWT
    user_id = int(get_jwt_identity())

    # Returns 404 if trek does not exist
    trek = Trek.query.get_or_404(trek_id)

    if trek.status != "Open":
        return jsonify({"error": "Trek is not open for booking"}), 400

    if trek.slots_available <= 0:
        return jsonify({"error": "No slots available"}), 400

    # Prevents duplicate booking
    if Booking.query.filter_by(user_id=user_id, trek_id=trek_id).first():
        return jsonify({"error": "You have already booked this trek"}), 409

    booking = Booking(user_id=user_id, trek_id=trek_id)

    # Increases booked slot count
    trek.slots_booked += 1

    db.session.add(booking)
    db.session.commit()
    cache.clear()  # Clears cached trek data

    return jsonify(booking.to_dict()), 201


@user_bp.route("/bookings/<int:booking_id>/cancel", methods=["PUT"])
@role_required("trekker")
def cancel_booking(booking_id):
    # Gets logged in user id from JWT
    user_id = int(get_jwt_identity())

    booking = Booking.query.get_or_404(booking_id)

    # Ensures users can cancel only their own booking
    if booking.user_id != user_id:
        return jsonify({"error": "Not your booking"}), 403

    if booking.status != "Booked":
        return jsonify({"error": "Only active bookings can be cancelled"}), 400

    booking.status = "Cancelled"

    trek = Trek.query.get(booking.trek_id)

    # Frees one slot after cancellation
    if trek and trek.slots_booked > 0:
        trek.slots_booked -= 1

    db.session.commit()
    cache.clear()

    return jsonify(booking.to_dict())


@user_bp.route("/history", methods=["GET"])
@role_required("trekker")
def history():
    # Gets logged in user id from JWT
    user_id = int(get_jwt_identity())

    # Shows latest bookings first
    bookings = Booking.query.filter_by(user_id=user_id).order_by(
        Booking.booking_date.desc()
    ).all()

    return jsonify([b.to_dict() for b in bookings])


@user_bp.route("/profile", methods=["PUT"])
@role_required("trekker")
def update_profile():
    # Gets logged in user id from JWT
    user_id = int(get_jwt_identity())

    user = User.query.get_or_404(user_id)
    data = request.get_json(force=True) or {}

    # Updates only the fields received in the request
    for field in ["full_name", "contact_number"]:
        if field in data:
            setattr(user, field, data[field])

    # Hashes the new password before saving
    if data.get("password"):
        user.set_password(data["password"])

    db.session.commit()

    return jsonify(user.to_dict())


@user_bp.route("/export-history", methods=["POST"])
@role_required("trekker")
def trigger_export():
    # Imports Celery task only when needed
    from tasks.jobs import export_booking_history

    user_id = int(get_jwt_identity())

    # Runs the export in the background
    task = export_booking_history.delay(user_id)

    return jsonify({
        "message": "Export started",
        "task_id": task.id
    }), 202


@user_bp.route("/export-history/<task_id>", methods=["GET"])
@role_required("trekker")
def export_status(task_id):
    # Imports Celery app
    from tasks.celery_app import celery

    # Gets the current status of the background task
    result = celery.AsyncResult(task_id)

    return jsonify({
        "state": result.state,
        "result": result.result if result.ready() else None,
    })