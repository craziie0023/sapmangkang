"""A-05 ข้อมูลสำหรับหน้าแรก (Dashboard): การ์ดตัวเลข + กราฟยอดขาย + ออเดอร์ล่าสุด + สินค้าขายดี

คืน JSON ด้วยชื่อฟิลด์ย่อแบบหน้าบ้าน (id/name/onhand/rop/cust/st ฯลฯ)
"""
from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from ..database import get_session
from ..models import Customer, MonthlySales, Order, OrderLine, OrderStatus, Product, User
from ..security import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def r2(x: float) -> float:
    return round(x + 1e-9, 2)


@router.get("")
def dashboard(session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    orders = session.exec(select(Order)).all()
    products = session.exec(select(Product)).all()
    months = session.exec(select(MonthlySales).order_by(MonthlySales.seq)).all()
    lines = session.exec(select(OrderLine)).all()
    pmap = {p.id: p for p in products}
    cmap = {c.id: c.name for c in session.exec(select(Customer)).all()}

    pending = [o for o in orders if o.status == OrderStatus.pending]
    low = [p for p in products if p.onhand < p.reorder_point and p.status.value == "ขาย"]
    sales_this = months[-1].amount if months else 0
    sales_prev = months[-2].amount if len(months) >= 2 else 0
    pct = r2((sales_this - sales_prev) / sales_prev * 100) if sales_prev else 0

    # ออเดอร์ล่าสุด (ไม่รวมใบเสนอราคา/หมดอายุ) 5 รายการ
    recent = [o for o in orders if o.status not in (OrderStatus.quote, OrderStatus.expired)][:5]

    # 5 อันดับสินค้าขายดี — รวมจำนวนแพ็คจาก OrderLine ต่อสินค้า
    sold: dict[str, int] = {}
    for ln in lines:
        sold[ln.product_id] = sold.get(ln.product_id, 0) + ln.qty
    top5 = sorted(sold.items(), key=lambda kv: kv[1], reverse=True)[:5]

    return {
        "kpis": {
            "sales_this_month": sales_this,
            "sales_change_pct": pct,
            "pending_orders": len(pending),
            "pending_amount": r2(sum(o.total for o in pending)),
            "backorder_packs": 2,                       # ยอดค้างส่ง (ตัวอย่าง)
            "low_stock": len(low),
            "products_total": len(products),
            "products_selling": sum(1 for p in products if p.status.value == "ขาย"),
            "reserved_total": sum(p.reserved for p in products),
            "damaged_total": sum(p.damaged for p in products),
            "due_installment2": 535.00,
        },
        "sales12": {
            "labels": [mo.label for mo in months],
            "data": [mo.amount for mo in months],
            "orders": [mo.orders for mo in months],
        },
        "low_stock": [
            {"id": p.id, "name": p.name, "onhand": p.onhand, "rop": p.reorder_point, "note": p.note}
            for p in low
        ],
        "recent_orders": [
            {"id": o.id, "cust": cmap.get(o.customer_id, o.customer_id), "total": o.total, "st": o.status.value}
            for o in recent
        ],
        "top5": [
            {"label": pmap[pid].name if pid in pmap else pid, "value": qty}
            for pid, qty in top5
        ],
    }
