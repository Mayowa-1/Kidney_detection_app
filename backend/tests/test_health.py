from app import create_app


def test_health_route_returns_ok():
    app = create_app("testing")
    client = app.test_client()

    response = client.get("/api/health")

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["status"] == "ok"
    assert payload["message"] == "Kidney prediction API is running"
    assert "artifacts" in payload
