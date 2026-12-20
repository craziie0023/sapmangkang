"""ชุดทดสอบ API — ครอบคลุม auth/RBAC + กติกาสำคัญตามเอกสารทดสอบระบบ (SD-01..04)

รัน:  PYTHONPATH=backend  pytest backend/tests -q
"""
from conftest import DRIVER, OWNER, SALES, SUSPENDED, WH


# ---------- การยืนยันตัวตน + แฮชรหัสผ่าน ----------
def test_login_success_returns_token(client):
    r = client.post("/api/auth/login", json={"username": OWNER, "password": "demo1234"})
    assert r.status_code == 200
    body = r.json()
    assert body["token"] and body["role"] == "owner"


def test_login_wrong_password(client):
    r = client.post("/api/auth/login", json={"username": OWNER, "password": "ผิด"})
    assert r.status_code == 401


def test_login_inactive_user_blocked(client):
    # arun.p ถูกตั้ง active=False ในข้อมูลตัวอย่าง (บัญชีถูกระงับ)
    r = client.post("/api/auth/login", json={"username": SUSPENDED, "password": "demo1234"})
    assert r.status_code == 403


def test_password_is_hashed_in_db():
    # อ่านจากฐานข้อมูลโดยตรง: ต้องไม่ใช่ข้อความธรรมดา
    from sqlmodel import Session, select
    from app.database import engine
    from app.models import User
    from app.security import is_hashed
    with Session(engine) as s:
        for u in s.exec(select(User)).all():
            assert is_hashed(u.password), f"{u.username} ยังเป็น plaintext"
            assert u.password != "demo1234"


# ---------- ต้องเข้าสู่ระบบก่อน (ไม่มีโทเคน = 401) ----------
def test_protected_requires_token(client):
    assert client.get("/api/products").status_code == 401
    assert client.get("/api/dashboard").status_code == 401
    assert client.get("/api/biz").status_code == 401
    assert client.post("/api/stock/receive", json={"product_id": "P-002", "qty": 1, "checker_name": "x"}).status_code == 401


def test_invalid_token_rejected(client):
    assert client.get("/api/products", headers={"Authorization": "Bearer invalid.token.value"}).status_code == 401


# ---------- RBAC: งานคลัง (เฉพาะ wh) ----------
def test_stock_receive_rbac(client, auth):
    body = {"product_id": "P-002", "qty": 3, "checker_name": "สมชาย"}
    assert client.post("/api/stock/receive", json=body, headers=auth(SALES)).status_code == 403
    assert client.post("/api/stock/receive", json=body, headers=auth(OWNER)).status_code == 403
    assert client.post("/api/stock/receive", json=body, headers=auth(WH)).status_code == 200


def test_stock_receive_requires_checker(client, auth):
    r = client.post("/api/stock/receive", json={"product_id": "P-002", "qty": 2}, headers=auth(WH))
    assert r.status_code == 422


def test_stock_adjust_requires_reason_and_guards_negative(client, auth):
    # ไม่มีเหตุผล -> 422
    r1 = client.post("/api/stock/adjust",
                     json={"product_id": "P-002", "mode": "add", "qty": 1, "checker_name": "ก"}, headers=auth(WH))
    assert r1.status_code == 422
    # ปรับลดจนติดลบ -> 409
    r2 = client.post("/api/stock/adjust",
                     json={"product_id": "P-002", "mode": "subtract", "qty": 999999, "reason": "x", "checker_name": "ก"},
                     headers=auth(WH))
    assert r2.status_code == 409


def test_stock_claim_damaged_moves_to_damaged(client, auth):
    before = _product(client, auth, "P-004")
    r = client.post("/api/stock/claim",
                    json={"product_id": "P-004", "kind": "damaged", "qty": 1, "reason": "แตกหัก", "checker_name": "ก"},
                    headers=auth(WH))
    assert r.status_code == 200
    after = r.json()["product"]
    assert after["onhand"] == before["onhand"] - 1
    assert after["dmg"] == before["dmg"] + 1


# ---------- RBAC: เอกสารธุรกิจ (สร้าง/ออก = sales) ----------
def test_quote_rbac(client, auth):
    body = {"customer_id": "C-001", "lines": [{"product_id": "P-002", "qty": 1}]}
    assert client.post("/api/biz/quotes", json=body, headers=auth(WH)).status_code == 403
    assert client.post("/api/biz/quotes", json=body, headers=auth(SALES)).status_code == 201


def test_invoice_deducts_stock(client, auth):
    before = _product(client, auth, "P-002")
    body = {"customer_id": "C-001", "lines": [{"product_id": "P-002", "qty": 2}], "trade_term": "pay_first"}
    r = client.post("/api/biz/invoices", json=body, headers=auth(SALES))
    assert r.status_code == 201
    after = _product(client, auth, "P-002")
    assert after["onhand"] == before["onhand"] - 2
    # created_by ต้องมาจากผู้ใช้ในโทเคน (ฝ่ายขาย) ไม่ใช่ค่าที่ไคลเอนต์ส่ง
    assert r.json()["created_by"] == "สมหญิง ใจดี"


def test_invoice_insufficient_stock_blocked(client, auth):
    onhand = _product(client, auth, "P-002")["onhand"]
    body = {"customer_id": "C-001", "lines": [{"product_id": "P-002", "qty": onhand + 1000}], "trade_term": "pay_first"}
    r = client.post("/api/biz/invoices", json=body, headers=auth(SALES))
    assert r.status_code == 409
    # สต็อกต้องไม่เปลี่ยน
    assert _product(client, auth, "P-002")["onhand"] == onhand


def test_void_requires_reason(client, auth):
    # สร้างใบเสนอราคาเพื่อนำไปยกเลิก
    q = client.post("/api/biz/quotes",
                    json={"customer_id": "C-001", "lines": [{"product_id": "P-002", "qty": 1}]},
                    headers=auth(SALES)).json()
    no = q["no"]
    assert client.post(f"/api/biz/{no}/void", json={"reason": ""}, headers=auth(SALES)).status_code == 422
    assert client.post(f"/api/biz/{no}/void", json={"reason": "ลูกค้ายกเลิก"}, headers=auth(SALES)).status_code == 200


def test_delivery_is_warehouse_only(client, auth):
    # ออก INV ก่อน (sales) แล้วลองออกใบส่งของด้วยสิทธิ์ sales -> 403
    inv = client.post("/api/biz/invoices",
                      json={"customer_id": "C-001", "lines": [{"product_id": "P-004", "qty": 1}], "trade_term": "ship_first"},
                      headers=auth(SALES)).json()
    no = inv["no"]
    assert client.post(f"/api/biz/{no}/delivery", json={}, headers=auth(SALES)).status_code == 403
    assert client.post(f"/api/biz/{no}/delivery", json={}, headers=auth(WH)).status_code == 200


def test_driver_confirm_delivery_ship_first(client, auth):
    # ship_first: INV -> DO(wh)=out_for_delivery -> ยืนยันส่ง(driver)=shipped_await_pay -> RE(sales)=completed
    inv = client.post("/api/biz/invoices",
                      json={"customer_id": "C-001", "lines": [{"product_id": "P-004", "qty": 1}], "trade_term": "ship_first"},
                      headers=auth(SALES)).json()
    no = inv["no"]
    do = client.post(f"/api/biz/{no}/delivery", json={}, headers=auth(WH)).json()
    assert do["status"] == "out_for_delivery"
    # ฝ่ายขายยืนยันส่งไม่ได้ (เฉพาะฝ่ายจัดส่ง)
    assert client.post(f"/api/biz/{no}/confirm-delivery", json={}, headers=auth(SALES)).status_code == 403
    conf = client.post(f"/api/biz/{no}/confirm-delivery", json={}, headers=auth(DRIVER))
    assert conf.status_code == 200 and conf.json()["status"] == "shipped_await_pay"
    # ยืนยันซ้ำไม่ได้
    assert client.post(f"/api/biz/{no}/confirm-delivery", json={}, headers=auth(DRIVER)).status_code == 409
    # ฝ่ายขายออกใบเสร็จปิดงาน
    assert client.post(f"/api/biz/{no}/receipt", json={}, headers=auth(SALES)).json()["status"] == "completed"


def test_driver_confirm_delivery_pay_first(client, auth):
    # pay_first: INV -> RE(sales) -> DO(wh)=out_for_delivery -> ยืนยันส่ง(driver)=completed
    inv = client.post("/api/biz/invoices",
                      json={"customer_id": "C-002", "lines": [{"product_id": "P-006", "qty": 1}], "trade_term": "pay_first"},
                      headers=auth(SALES)).json()
    no = inv["no"]
    client.post(f"/api/biz/{no}/receipt", json={}, headers=auth(SALES))
    do = client.post(f"/api/biz/{no}/delivery", json={}, headers=auth(WH)).json()
    assert do["status"] == "out_for_delivery"
    conf = client.post(f"/api/biz/{no}/confirm-delivery", json={}, headers=auth(DRIVER)).json()
    assert conf["status"] == "completed"


# ---------- E-04 แก้ไขข้อมูลสมาชิก ----------
def test_owner_can_edit_member(client, auth):
    users = client.get("/api/users", headers=auth(OWNER)).json()
    target = next(u for u in users if u["role"] == "wh")
    r = client.patch(f"/api/users/{target['id']}",
                     json={"full_name": "สมชาย แก้ไขแล้ว", "title": "หัวหน้าคลัง"}, headers=auth(OWNER))
    assert r.status_code == 200
    assert r.json()["name"] == "สมชาย แก้ไขแล้ว" and r.json()["title"] == "หัวหน้าคลัง"
    # ฝ่ายขายแก้ไขไม่ได้ (เฉพาะเจ้าของ)
    assert client.patch(f"/api/users/{target['id']}", json={"title": "x"}, headers=auth(SALES)).status_code == 403
    # อีเมลว่าง -> 422
    assert client.patch(f"/api/users/{target['id']}", json={"email": "  "}, headers=auth(OWNER)).status_code == 422


# ---------- E-04 ผู้ใช้ 1 คนถือได้หลายสิทธิ์ ----------
def test_user_multi_roles(client, auth):
    # เจ้าของสร้างผู้ใช้ที่มีทั้งสิทธิ์ฝ่ายขาย + ฝ่ายคลัง
    created = client.post("/api/users", json={
        "username": "multi.user", "email": "multi@sm.example", "full_name": "มัลติ สองสิทธิ์",
        "title": "ขาย+คลัง", "role": "sales", "roles": ["sales", "wh"],
    }, headers=auth(OWNER))
    assert created.status_code == 201, created.text
    body = created.json()
    assert set(body["roles"]) == {"sales", "wh"}
    assert body["role"] == "sales"          # สิทธิ์หลักตามลำดับความสำคัญ

    # ล็อกอินแล้วต้องได้ roles ทั้งสอง
    login = client.post("/api/auth/login", json={"username": "multi.user", "password": "demo1234"}).json()
    assert set(login["roles"]) == {"sales", "wh"}
    hdr = {"Authorization": f"Bearer {login['token']}"}

    # ใช้สิทธิ์ฝ่ายคลังได้ (รับสินค้าเข้า) และสิทธิ์ฝ่ายขายได้ (ออกใบเสนอราคา)
    assert client.post("/api/stock/receive",
                       json={"product_id": "P-002", "qty": 1, "checker_name": "multi"}, headers=hdr).status_code == 200
    assert client.post("/api/biz/quotes",
                       json={"customer_id": "C-001", "lines": [{"product_id": "P-002", "qty": 1}]}, headers=hdr).status_code == 201

    # ปรับสิทธิ์เหลือฝ่ายขายอย่างเดียว -> ใช้สิทธิ์ฝ่ายคลังไม่ได้แล้ว (403)
    r = client.patch(f"/api/users/{body['id']}", json={"roles": ["sales"]}, headers=auth(OWNER))
    assert r.status_code == 200 and r.json()["roles"] == ["sales"]
    login2 = client.post("/api/auth/login", json={"username": "multi.user", "password": "demo1234"}).json()
    hdr2 = {"Authorization": f"Bearer {login2['token']}"}
    assert client.post("/api/stock/receive",
                       json={"product_id": "P-002", "qty": 1, "checker_name": "multi"}, headers=hdr2).status_code == 403


# ---------- รายงาน: บทบาทมาจากโทเคน ไม่ใช่ query param ----------
def test_stock_report_cost_visibility_by_role(client, auth):
    owner = client.get("/api/reports/stock", headers=auth(OWNER)).json()
    sales = client.get("/api/reports/stock", headers=auth(SALES)).json()
    assert owner["canCost"] is True
    assert sales["canCost"] is False
    # แม้ส่ง query ปลอม role=owner มาด้วย สิทธิ์ก็ยังมาจากโทเคน (sales)
    spoof = client.get("/api/reports/stock?role=owner", headers=auth(SALES)).json()
    assert spoof["canCost"] is False


def test_users_management_owner_only(client, auth):
    assert client.get("/api/users", headers=auth(SALES)).status_code == 403
    assert client.get("/api/users", headers=auth(OWNER)).status_code == 200


def test_sales_compare_three_years(client, auth):
    r = client.get("/api/reports/compare?years=3", headers=auth(OWNER))
    assert r.status_code == 200
    years = r.json()["years"]
    assert len(years) == 3
    assert years[0]["yoy"] is None            # ปีแรกสุดไม่มีฐานเทียบ
    assert all(y["total"] > 0 for y in years)


# ---------- ตัวช่วย ----------
def _product(client, auth, pid: str) -> dict:
    return client.get(f"/api/products/{pid}", headers=auth(WH)).json()
