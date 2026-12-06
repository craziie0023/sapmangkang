"""โมเดลตารางฐานข้อมูล (SQLModel) — รูปแบบตามภาพตัวอย่าง

ออกแบบให้ตรงกับชนิดข้อมูลในหน้าบ้าน (Mockup/src/types.ts)
ตารางที่มีรหัสธุรกิจ (เช่น P-001, C-001, SO-...) ใช้รหัสนั้นเป็น primary key
ตารางลูก (บรรทัด/งวด/เอกสาร ฯลฯ) ใช้ id อัตโนมัติ
"""
from enum import Enum

from sqlmodel import Field, SQLModel


# ---------- Enum (ตรงกับ type ในหน้าบ้าน) ----------
class Role(str, Enum):
    owner = "owner"
    sales = "sales"
    wh = "wh"
    driver = "driver"


class CustomerType(str, Enum):
    corporate = "นิติบุคคล"
    individual = "บุคคลธรรมดา"


class ProductStatus(str, Enum):
    selling = "ขาย"
    discontinued = "เลิกจำหน่าย"


class PaymentTerm(str, Enum):
    full = "100%"
    split = "50/50"


class OrderStatus(str, Enum):
    quote = "quote"
    expired = "expired"
    pending = "pending"
    ready = "ready"
    partial = "partial"
    comp = "comp"
    closed = "closed"
    cancel = "cancel"


class PayState(str, Enum):
    paid = "paid"
    due = "due"
    wait = "wait"
    cheque = "cheque"
    partial = "partial"
    void = "void"


class RoundState(str, Enum):
    ok = "ok"
    wait = "wait"
    fail = "fail"


# ---------- ข้อมูลกิจการ (ตั้งค่า) ----------
class Company(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    branch: str
    address: str
    tax_id: str
    tel: str


# ---------- ผู้ใช้/สมาชิก (E-04) ----------
class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True)
    full_name: str
    title: str
    role: Role = Field(index=True)
    active: bool = True
    last_login: str | None = None
    # หมายเหตุ: ระบบจริงต้องเก็บเป็นแฮช ไม่ใช่ข้อความธรรมดา
    password: str = "demo1234"


# ---------- ลูกค้า (B-01) ----------
class Customer(SQLModel, table=True):
    id: str = Field(primary_key=True)          # เช่น C-001
    name: str = Field(index=True)
    ctype: CustomerType
    branch: str
    tax_id: str
    address: str
    email: str


class ShipAddress(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    customer_id: str = Field(foreign_key="customer.id", index=True)
    name: str
    address: str
    contact: str
    phone: str


# ---------- ผู้ขาย (C-04) ----------
class Vendor(SQLModel, table=True):
    id: str = Field(primary_key=True)          # เช่น V-001
    name: str


# ---------- สินค้าและสต็อก (C-01) ----------
class Product(SQLModel, table=True):
    id: str = Field(primary_key=True)          # เช่น P-001
    name: str = Field(index=True)
    category: str = Field(index=True)
    per: str                                   # รายละเอียดใน 1 แพ็ค เช่น "12 ด้าม"
    price: float                               # ราคาขายต่อแพ็ค
    onhand: int = 0                            # คงเหลือ
    reserved: int = 0                          # จองแล้ว
    available: int = 0                         # พร้อมขาย
    reorder_point: int = 0                     # จุดสั่งซื้อ
    damaged: int = 0                           # คลังชำรุด
    cost: float = 0                            # ต้นทุนเฉลี่ย (เจ้าของเห็นคนเดียว)
    status: ProductStatus = ProductStatus.selling
    note: str | None = None


class SpecialPrice(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    customer_id: str = Field(foreign_key="customer.id", index=True)
    product_id: str = Field(foreign_key="product.id", index=True)
    price: float


# ---------- ออเดอร์ (B-02) ----------
class Order(SQLModel, table=True):
    id: str = Field(primary_key=True)          # เช่น SO-256911-0001 หรือ QT-...
    customer_id: str = Field(foreign_key="customer.id", index=True)
    order_date: str
    exp_date: str | None = None               # วันหมดอายุ (ใบเสนอราคา)
    qty: int = 0                               # จำนวนรวม (แพ็ค)
    sent: int = 0                              # ส่งแล้ว (แพ็ค)
    total: float = 0                           # ยอดรวมทั้งสิ้น
    term: PaymentTerm = PaymentTerm.full
    paid: float = 0                            # ชำระแล้ว
    status: OrderStatus = Field(default=OrderStatus.pending, index=True)
    note: str | None = None
    cancel_note: str | None = None
    claim_until: str | None = None
    claim_open: bool = False
    overpaid: float = 0                        # เงินรับเกิน


class OrderLine(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    order_id: str = Field(foreign_key="order.id", index=True)
    product_id: str = Field(foreign_key="product.id")
    qty: int                                   # จำนวนสั่ง (แพ็ค)
    price: float                               # ราคาต่อแพ็ค
    sent: int = 0                              # ส่งแล้ว (แพ็ค) — ใช้สร้าง dl ให้หน้าบ้าน
    reserved: int = 0                          # จองไว้สำหรับออเดอร์นี้ (แพ็ค)


class Installment(SQLModel, table=True):
    """งวดการชำระเงิน (100% หนึ่งงวด / 50-50 สองงวด)"""
    id: int | None = Field(default=None, primary_key=True)
    order_id: str = Field(foreign_key="order.id", index=True)
    seq: int                                   # ลำดับงวด 0,1
    name: str                                  # เช่น "งวดที่ 1 (50%)"
    amount: float
    state: PayState = PayState.due
    info: str = ""


class DeliveryRound(SQLModel, table=True):
    """รอบส่งสินค้า"""
    id: int | None = Field(default=None, primary_key=True)
    order_id: str = Field(foreign_key="order.id", index=True)
    dn: str                                    # เลขที่ใบส่งสินค้า DN-...
    label: str                                 # เช่น "รอบที่ 1"
    date: str
    qty: int
    state: RoundState = RoundState.wait


class Document(SQLModel, table=True):
    """เอกสารของออเดอร์ (QT, IV, TX, RC, DN, CN)"""
    id: int | None = Field(default=None, primary_key=True)
    order_id: str = Field(foreign_key="order.id", index=True)
    no: str = Field(index=True)                # เลขที่เอกสาร
    doc_type: str                              # ชื่อประเภทเอกสาร
    date: str
    amount: float | None = None
    before_vat: float | None = None
    vat: float | None = None
    is_tax: bool = False                       # เป็นเอกสารภาษีหรือไม่
    mail_status: str | None = None             # สถานะส่งต้นฉบับทางไปรษณีย์


class Claim(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    order_id: str = Field(foreign_key="order.id", index=True)
    no: str                                    # CL-...
    product_id: str = Field(foreign_key="product.id")
    qty: int
    reported_by: str
    date: str
    state: str                                 # รอจัดสรร / รอส่ง / ส่งแล้ว


class OrderHistory(SQLModel, table=True):
    """ประวัติการทำรายการของออเดอร์ (ใคร ทำอะไร เมื่อไร)"""
    id: int | None = Field(default=None, primary_key=True)
    order_id: str = Field(foreign_key="order.id", index=True)
    at: str
    user: str
    action: str


class Notification(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    roles: str                                 # รายการ role คั่นด้วย , เช่น "owner,sales"
    icon: str
    text: str
    sub: str
    link: str
    read: bool = False


class MonthlySales(SQLModel, table=True):
    """ยอดขาย/จำนวนออเดอร์รายเดือน สำหรับกราฟในแดชบอร์ด (A-05)
    หมายเหตุ: ชุดนี้เป็นกราฟ 12 เดือนย้อนหลัง (rolling) ของแดชบอร์ด
    ส่วนรายงานการขายแยกรายปี (D-01) ใช้ตาราง SalesByMonth ด้านล่าง
    """
    id: int | None = Field(default=None, primary_key=True)
    seq: int                                   # ลำดับเดือนบนแกน X
    label: str                                 # เช่น "พ.ย."
    amount: float                              # ยอดขาย (บาท)
    orders: int                                # จำนวนออเดอร์


# ---------- รายงาน (D-01…D-03) ----------
class MoveType(str, Enum):
    """ประเภทความเคลื่อนไหวสต็อก (Stock movement)"""
    receive = "รับเข้า"
    issue = "จ่ายออก"
    ret = "ส่งคืน"
    adjust = "ปรับปรุง"
    damage = "ชำรุด"


class SalesByMonth(SQLModel, table=True):
    """D-01 ยอดขายรายเดือนแยกตามปี (พ.ศ.) · หน่วยยอดขาย: บาท (ไม่รวม VAT)"""
    id: int | None = Field(default=None, primary_key=True)
    year: int = Field(index=True)              # ปี พ.ศ. เช่น 2569
    month: int = Field(index=True)             # เดือน 0–11 (ม.ค.–ธ.ค.)
    amount: float                              # ยอดขาย (บาท)
    orders: int                                # จำนวนออเดอร์


class StockOpening(SQLModel, table=True):
    """D-03 ยอดยกมาต้นเดือน (แพ็ค) ต่อสินค้า แยกตามงวด 'พ.ศ.-เดือน' เช่น 2569-11"""
    id: int | None = Field(default=None, primary_key=True)
    period: str = Field(index=True)            # 'YYYY-MM' (พ.ศ.-เดือน)
    product_id: str = Field(foreign_key="product.id", index=True)
    qty: int                                   # ยอดยกมา (แพ็ค)


class StockMovement(SQLModel, table=True):
    """D-03 รายการความเคลื่อนไหวสต็อก · qty: + รับเข้า / − จ่ายออก,ชำรุด"""
    id: int | None = Field(default=None, primary_key=True)
    period: str = Field(index=True)            # 'YYYY-MM' (พ.ศ.-เดือน)
    date: str                                  # วันที่ (ข้อความ เช่น "6 พ.ย. 2569")
    doc: str = Field(index=True)               # เลขที่เอกสาร GR/DN/ADJ/CL
    product_id: str = Field(foreign_key="product.id", index=True)
    move_type: MoveType
    qty: int                                   # บวก = เข้า, ลบ = ออก
