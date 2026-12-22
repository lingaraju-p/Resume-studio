import pytest

from app import app


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_builder_page_loads(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"Build a resume that stands out" in response.data


def test_portfolio_page_loads(client):
    response = client.get("/portfolio")
    assert response.status_code == 200
    assert b"pf-name" in response.data


def test_health_endpoint_returns_ok(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok", "service": "resume-builder"}


def test_unknown_page_returns_404(client):
    assert client.get("/does-not-exist").status_code == 404
