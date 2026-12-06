"""Schema สำหรับรับค่าจากคำขอ (request body) และผลลัพธ์บางส่วน
แยกจากตาราง เพื่อไม่ให้ไคลเอนต์ส่ง id/ยอดเงินที่ต้องคำนวณเองเข้ามา
"""
from sqlmodel import SQLModel

from .models import ProductStatus, Role


class ProductCreate(SQLModel):
    id: str
    name: str
    category: str
    per: str
    price: float
    reorder_point: int = 10
    cost: float = 0
    status: ProductStatus = ProductStatus.selling
    note: str | None = None


class ProductUpdate(SQLModel):
    name: str | None = None
    category: str | None = None
    per: str | None = None
    price: float | None = None
    reorder_point: int | None = None
    status: ProductStatus | None = None
    note: str | None = None


class UserCreate(SQLModel):
    username: str
    email: str
    full_name: str
    title: str
    role: Role
    password: str = "demo1234"


class PaymentRequest(SQLModel):
    """ยืนยันรับเงินของงวดหนึ่ง (B-06/B-08)"""
    installment_seq: int
    channel: str                 # cash / transfer / cheque
    amount: float                # ยอดรับจริง
    date: str | None = None


class LoginRequest(SQLModel):
    username: str
    password: str


class LoginResponse(SQLModel):
    username: str
    full_name: str
    title: str
    role: Role
