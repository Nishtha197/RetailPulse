import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_api():
    print("Testing API Endpoints...")
    r = client.get("/api/health")
    assert r.status_code == 200, f"Health check failed: {r.status_code}"
    print("  -> GET /api/health: OK", r.json())

    r = client.get("/api/dashboard/status")
    assert r.status_code == 200, f"Status check failed: {r.status_code}"
    print("  -> GET /api/dashboard/status: OK", r.json())

    r = client.get("/api/dashboard/kpis")
    assert r.status_code == 200, f"KPIs check failed: {r.status_code}"
    print("  -> GET /api/dashboard/kpis: OK", r.json()["total_revenue"])

    r = client.get("/api/dashboard/overview")
    assert r.status_code == 200, f"Overview check failed: {r.status_code}"
    print("  -> GET /api/dashboard/overview: OK")

    r = client.get("/api/sales/trends?timeframe=monthly")
    assert r.status_code == 200
    print(f"  -> GET /api/sales/trends: OK ({len(r.json()['points'])} points)")

    r = client.get("/api/sales/country-revenue")
    assert r.status_code == 200
    print(f"  -> GET /api/sales/country-revenue: OK ({len(r.json())} countries)")

    r = client.get("/api/products?limit=5")
    assert r.status_code == 200
    print(f"  -> GET /api/products: OK")

    r = client.get("/api/customers?limit=5")
    assert r.status_code == 200
    print(f"  -> GET /api/customers: OK")

    r = client.get("/api/orders?limit=5")
    assert r.status_code == 200
    print(f"  -> GET /api/orders: OK")

    r = client.get("/api/insights")
    assert r.status_code == 200
    print(f"  -> GET /api/insights: OK ({len(r.json()['insights'])} insights)")

    print("ALL API ROUTE ENDPOINTS VALIDATED SUCCESSFULLY!")

if __name__ == "__main__":
    test_api()
