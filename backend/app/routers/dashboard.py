"""A-05 ข้อมูลสำหรับหน้าแรก (Dashboard): การ์ดตัวเลข + กราฟยอดขาย"""
from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from ..database import get_session
from ..models import MonthlySales, Order, OrderStatus, Product

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("")
def dashboard(session: Session = Depends(get_session)) -> dict:
    orders = session.exec(select(Order)).all()
    products = session.exec(select(Product)).all()
    months = session.exec(select(MonthlySales).order_by(MonthlySales.seq)).all()

    pending = [o for o in orders if o.status == OrderStatus.pending]
    low = [p for p in products if p.onhand < p.reorder_point and p.status.value == "ขาย"]
    sales_this = months[-1].amount if months else 0
    sales_prev = months[-2].amount if len(months) >= 2 else 0
    pct = round((sales_this - sales_prev) / sales_prev * 100, 2) if sales_prev else 0

    return {
        "kpis": {
            "sales_this_month": sales_this,
            "sales_change_pct": pct,
            "pending_orders": len(pending),
            "pending_amount": round(sum(o.total for o in pending), 2),
            "backorder_packs": 2,                       # ยอดค้างส่ง (ตัวอย่าง)
            "low_stock": len(low),
            "reserved_total": sum(p.reserved for p in products),
            "damaged_total": sum(p.damaged for p in products),
            "due_installment2": 535.00,
        },
        "sales12": {
            "labels": [mo.label for mo in months],
            "data": [mo.amount for mo in months],      # ยอดขาย (ตรงกับ SALES12.data ของหน้าบ้าน)
            "orders": [mo.orders for mo in months],     # จำนวนออเดอร์ (ORDERS12)
        },
        "low_stock": [p.model_dump() for p in low],
    }
