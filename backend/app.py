from flask import Flask, send_from_directory
from flask_cors import CORS
import os

from config import Config
from extensions import db, jwt, cache


def create_app():
    app = Flask(
        __name__,
        static_folder=os.path.join(os.path.dirname(__file__), "..", "frontend"),
        static_url_path="",
    )

    app.config.from_object(Config)

    # Initializes database, JWT and cache
    db.init_app(app)
    jwt.init_app(app)
    cache.init_app(app)

    # Allows frontend and backend to communicate
    CORS(app)

    from routes.auth import auth_bp
    from routes.admin import admin_bp
    from routes.staff import staff_bp
    from routes.user import user_bp

    # Registers all route blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(staff_bp, url_prefix="/api/staff")
    app.register_blueprint(user_bp, url_prefix="/api/user")

    # Serves frontend files
    @app.route("/")
    @app.route("/<path:path>")
    def serve_frontend(path=""):
        frontend_dir = app.static_folder
        full_path = os.path.join(frontend_dir, path)

        # Returns requested file if it exists
        if path and os.path.isfile(full_path):
            return send_from_directory(frontend_dir, path)

        # Loads the main frontend page
        return send_from_directory(frontend_dir, "index.html")

    return app


app = create_app()

if __name__ == "__main__":
    # Starts the Flask development server
    app.run(debug=True, port=5000)