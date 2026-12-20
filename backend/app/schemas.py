"""Schema สำหรับรับค่าจากคำขอ (request body) และผลลัพธ์บางส่วน
แยกจากตาราง เพื่อไม่ให้ไคลเอนต์ส่ง id/ยอดเงินที่ต้องคำนวณเองเข้ามา
"""
from sqlmodel import SQLModel

from .models import CustomerType, ProductStatus, Role, TradeTerm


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
    role: Role                              # สิทธิ์หลัก (เผื่อไว้เพื่อความเข้ากันได้)
    roles: list[Role] | None = None         # สิทธิ์ทั้งหมด (1 คนถือได้หลายสิทธิ์)
    password: str = "demo1234"


class UserUpdate(SQLModel):
    """แก้ไขข้อมูลสมาชิก (ส่งเฉพาะฟิลด์ที่ต้องการแก้) — ไม่แก้ username/รหัสผ่าน"""
    email: str | None = None
    full_name: str | None = None
    title: str | None = None
    role: Role | None = None
    roles: list[Role] | None = None         # ปรับสิทธิ์หลายบทบาทพร้อมกัน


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
    token: str
    username: str
    full_name: str
    title: str
    role: Role


# ---------- ลูกค้า (B-01) ----------
class CustomerCreate(SQLModel):
    """เพิ่มลูกค้าใหม่ — ฟอร์ม: ชื่อบริษัท/ลูกค้า* · เลขประจำตัวผู้เสียภาษี · เบอร์โทรศัพท์ · ที่อยู่"""
    name: str
    tax_id: str = ""
    tel: str = ""
    address: str = ""
    ctype: CustomerType = CustomerType.corporate
    branch: str = "สำนักงานใหญ่"
    email: str = ""
    vat_out: float = 7.0


# ---------- เอกสารธุรกิจ (SD-01/02) ----------
class BizLineIn(SQLModel):
    product_id: str
    qty: int
    unit_price: float | None = None     # ว่าง = ใช้ราคาขายของสินค้า
    discount: float = 0


class QuoteCreate(SQLModel):
    """สร้างใบเสนอราคา (QT)"""
    customer_id: str
    lines: list[BizLineIn]
    date: str | None = None
    actor: str = "ฝ่ายขาย"


class InvoiceFromQuote(SQLModel):
    """ออกใบแจ้งหนี้ (INV) จากใบเสนอราคา"""
    trade_term: TradeTerm
    date: str | None = None
    actor: str = "ฝ่ายขาย"


class InvoiceCreate(SQLModel):
    """สร้างใบแจ้งหนี้ (INV) โดยตรง (ไม่ผ่าน QT)"""
    customer_id: str
    lines: list[BizLineIn]
    trade_term: TradeTerm
    date: str | None = None
    actor: str = "ฝ่ายขาย"


class IssueRequest(SQLModel):
    """ออกเอกสารถัดไปในสาย (RE/DO)"""
    date: str | None = None
    actor: str = "ฝ่ายขาย"


class VoidRequest(SQLModel):
    """ยกเลิกเอกสาร (ต้องระบุสาเหตุ)"""
    reason: str | None = None
    actor: str = "ฝ่ายขาย"


# ---------- งานคลังสินค้า (SD-03) ----------
class StockInRequest(SQLModel):
    """รับสินค้าเข้าคลัง (+Stock In)"""
    product_id: str
    qty: int
    checker_name: str | None = None
    note: str | None = None
    actor: str = "ฝ่ายคลัง"


class StockAdjustRequest(SQLModel):
    """ปรับปรุงยอดสต็อก (Stock Adjustment)"""
    product_id: str
    mode: str                 # add / subtract / set
    qty: int                  # จำนวน (โหมด set = ยอดใหม่)
    reason: str | None = None
    checker_name: str | None = None
    actor: str = "ฝ่ายคลัง"


class ClaimRequest(SQLModel):
    """บันทึกเคลมสินค้าตีกลับ"""
    product_id: str
    kind: str                 # restock / damaged
    qty: int
    reason: str | None = None
    checker_name: str | None = None
    actor: str = "ฝ่ายคลัง"
