"""ค่าตั้งต้นสำหรับ pytest — ใช้ฐานข้อมูล SQLite ชั่วคราว (ไม่แตะ Postgres จริง)

ต้องตั้งค่า DATABASE_URL ก่อน import แอป เพราะ database.py อ่าน env ตอน import
"""
import os
import pathlib
import tempfile

os.environ.setdefault("SECRET_KEY", "test-secret-key")
os.environ["TOKEN_TTL_SECONDS"] = "3600"
_DB = pathlib.Path(tempfile.gettempdir()) / "sapmangkang_pytest.db"
if _DB.exists():
    _DB.unlink()
os.environ["DATABASE_URL"] = f"sqlite:///{_DB.as_posix()}"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402


@pytest.fixture(scope="session")
def client():
    # context manager => lifespan ทำงาน (สร้างตาราง + seed + แฮชรหัสผ่าน)
    from app.main import app
    with TestClient(app) as c:
        yield c


@pytest.fixture(scope="session")
def auth(client):
    """คืนฟังก์ชันสร้าง header Authorization จากชื่อผู้ใช้ (รหัสเริ่มต้น demo1234)"""
    def _hdr(username: str, password: str = "demo1234") -> dict:
        r = client.post("/api/auth/login", json={"username": username, "password": password})
        assert r.status_code == 200, r.text
        return {"Authorization": f"Bearer {r.json()['token']}"}
    return _hdr


# ชื่อผู้ใช้ตามข้อมูลตัวอย่าง
OWNER, SALES, WH, DRIVER = "khun.se", "somying", "somchai", "somsak"
SUSPENDED = "arun.p"      # บัญชีที่ถูกระงับ (active=False) สำหรับทดสอบการบล็อกล็อกอิน
