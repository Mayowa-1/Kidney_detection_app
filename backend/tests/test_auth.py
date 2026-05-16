from app import create_app
from app.extensions import db


def make_client():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
    return app, app.test_client()


def register_user(client, email="jane@example.com", password="password123"):
    return client.post(
        "/api/auth/register",
        json={
            "full_name": "Jane Doe",
            "email": email,
            "password": password,
            "confirm_password": password,
        },
    )


def test_register_creates_user_and_returns_tokens():
    app, client = make_client()

    response = register_user(client)

    assert response.status_code == 201
    payload = response.get_json()
    assert payload["message"] == "Registration successful."
    assert payload["user"]["email"] == "jane@example.com"
    assert payload["access_token"]
    assert payload["refresh_token"]

    with app.app_context():
        db.drop_all()


def test_register_rejects_duplicate_email():
    app, client = make_client()
    register_user(client)

    response = register_user(client)

    assert response.status_code == 409
    assert response.get_json()["error"] == "Conflict"

    with app.app_context():
        db.drop_all()


def test_login_returns_tokens_for_valid_credentials():
    app, client = make_client()
    register_user(client)

    response = client.post(
        "/api/auth/login",
        json={"email": "jane@example.com", "password": "password123"},
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["message"] == "Login successful."
    assert payload["access_token"]

    with app.app_context():
        db.drop_all()


def test_login_rejects_invalid_credentials():
    app, client = make_client()
    register_user(client)

    response = client.post(
        "/api/auth/login",
        json={"email": "jane@example.com", "password": "wrong-password"},
    )

    assert response.status_code == 401
    assert response.get_json()["error"] == "Unauthorized"

    with app.app_context():
        db.drop_all()


def test_me_returns_current_user_profile():
    app, client = make_client()
    register_response = register_user(client)
    token = register_response.get_json()["access_token"]

    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.get_json()["user"]["email"] == "jane@example.com"

    with app.app_context():
        db.drop_all()
