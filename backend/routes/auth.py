from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from extensions import db
from models import User

# Blueprint for authentication routes
auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(force=True) or {}

    required = ["full_name", "email", "password"]

    # Checks if required fields are missing
    missing = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    # Prevents duplicate email registration
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already registered"}), 409

    # Every new user is registered as a trekker
    user = User(
        full_name=data["full_name"],
        email=data["email"],
        contact_number=data.get("contact_number"),
        role="trekker",
    )

    # Stores encrypted password
    user.set_password(data["password"])

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "Registered successfully. Please log in."}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(force=True) or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400

    user = User.query.filter_by(email=email).first()

    # Verifies the entered password with stored password
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid credentials"}), 401

    if not user.is_active:
        return jsonify({"error": "This account has been deactivated/blacklisted"}), 403

    # Creates JWT token after successful login
    token = create_access_token(
        identity=str(user.id),
        additional_claims={"role": user.role}
    )

    return jsonify({"token": token, "user": user.to_dict()}), 200


@auth_bp.route("/me", methods=["GET"])
def me():
    # Verifies whether JWT token is valid
    from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity, get_jwt

    try:
        verify_jwt_in_request()
    except Exception:
        return jsonify({"error": "Not authenticated"}), 401

    # Gets logged in user using id stored in JWT
    user = User.query.get(int(get_jwt_identity()))

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify(user.to_dict())