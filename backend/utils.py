from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt


# Checks whether the logged in user has the required role
def role_required(*allowed_roles):
    def decorator(fn):
        @wraps(fn)  # Keeps the original function information
        def wrapper(*args, **kwargs):
            # Verifies JWT token
            verify_jwt_in_request()

            # Gets user details stored in the JWT
            claims = get_jwt()

            # Allows only users with the required role
            if claims.get("role") not in allowed_roles:
                return jsonify({"error": "Forbidden: insufficient role"}), 403

            return fn(*args, **kwargs)

        return wrapper

    return decorator