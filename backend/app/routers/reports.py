"""รายงาน (D-01…D-03) — คืน JSON ด้วยชื่อฟิลด์ย่อแบบหน้าบ้าน

D-01 /api/reports/sales?year=2569        รายงานการขายรายเดือน/รายปี
D-02 /api/reports/stock?role=owner        รายงานสินค้าในสต็อก (snapshot)
D-03 /api/reports/movement/months         รายการเดือนที่มีข้อมูลเคลื่อนไหว
     /api/reports/movement?period=2569-11  รายงานความเคลื่อนไหวสต็อกรายเดือน
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import MoveType, Product, SalesByMonth, StockMovement, StockOpening

router = APIRouter(prefix="/api/reports", tags=["reports"])

MONTH12 = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
MONTH_FULL = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
              "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"]


def _r2(n: float) -> float:
    return round(n + 1e-9, 2)


def _period_label(period: str) -> str:
    """'2569-11' -> 'พฤศจิกายน 2569'"""
    yr, mo = period.split("-")
    return f"{MONTH_FULL[int(mo) - 1]} {yr}"


# ---------- D-01 รายงานการขาย ----------
@router.get("/sales")
def sales_report(year: int = 2569, session: Session = Depends(get_session)) -> dict:
    rows = session.exec(select(SalesByMonth).where(SalesByMonth.year == year).order_by(SalesByMonth.month)).all()
    if not rows:
        raise HTTPException(404, f"ไม่มีข้อมูลยอดขายปี {year}")
    prev = session.exec(select(SalesByMonth).where(SalesByMonth.year == year - 1).order_by(SalesByMonth.month)).all()
    prev_map = {p.month: p.amount for p in prev}

    active = [r for r in rows if r.amount > 0 or r.orders > 0]        # ตัดเดือนที่ยังไม่สิ้นงวด
    total_sales = _r2(sum(r.amount for r in active))
    total_orders = sum(r.orders for r in active)
    avg = _r2(total_sales / total_orders) if total_orders else 0
    prev_total = _r2(sum(prev_map.values())) if prev else 0
    yoy = _r2((total_sales - prev_total) / prev_total * 100) if prev_total else 0
    best = max(active, key=lambda r: r.amount, default=None)

    out_rows = []
    for r in rows:
        pv = prev_map.get(r.month, 0)
        future = r.amount == 0 and r.orders == 0
        out_rows.append({
            "m": r.month, "label": MONTH12[r.month], "sales": r.amount, "orders": r.orders,
            "avg": _r2(r.amount / r.orders) if r.orders else 0,
            "prev": pv, "pct": _r2((r.amount - pv) / pv * 100) if pv else 0,
            "future": future,
        })

    return {
        "year": year, "hasPrev": bool(prev), "labels": MONTH12, "rows": out_rows,
        "totals": {"sales": total_sales, "orders": total_orders, "avg": avg, "prevTotal": prev_total, "yoy": yoy},
        "best": {"m": best.month, "label": MONTH12[best.month], "sales": best.amount} if best else None,
    }


# ---------- D-02 รายงานสินค้าในสต็อก ----------
@router.get("/stock")
def stock_report(role: str = "owner", session: Session = Depends(get_session)) -> dict:
    products = session.exec(select(Product)).all()
    can_cost = role == "owner"        # เฉพาะเจ้าของเห็นต้นทุน/มูลค่าคงคลัง (เหมือนกติกาหน้าบ้าน)

    rows = []
    for p in products:
        row = {
            "id": p.id, "name": p.name, "cat": p.category, "per": p.per,
            "onhand": p.onhand, "res": p.reserved, "avail": p.available,
            "dmg": p.damaged, "rop": p.reorder_point, "status": p.status.value,
        }
        if can_cost:
            row["cost"] = p.cost
            row["value"] = _r2(p.onhand * p.cost)
        rows.append(row)

    totals = {
        "items": len(products),
        "onhand": sum(p.onhand for p in products),
        "reserved": sum(p.reserved for p in products),
        "available": sum(p.available for p in products),
        "damaged": sum(p.damaged for p in products),
        "low": sum(1 for p in products if p.onhand < p.reorder_point and p.status.value == "ขาย"),
    }
    if can_cost:
        totals["stockValue"] = _r2(sum(p.onhand * p.cost for p in products))

    return {"canCost": can_cost, "rows": rows, "totals": totals}


# ---------- D-03 รายงานความเคลื่อนไหวสต็อก ----------
@router.get("/movement/months")
def movement_months(session: Session = Depends(get_session)) -> list[dict]:
    periods = session.exec(select(StockMovement.period).distinct()).all()
    keys = sorted(set(periods), reverse=True)      # ใหม่สุดก่อน
    return [{"key": k, "label": _period_label(k)} for k in keys]


@router.get("/movement")
def movement_report(period: str = "2569-11", session: Session = Depends(get_session)) -> dict:
    moves = session.exec(select(StockMovement).where(StockMovement.period == period)).all()
    openings = session.exec(select(StockOpening).where(StockOpening.period == period)).all()
    if not moves and not openings:
        raise HTTPException(404, f"ไม่มีข้อมูลความเคลื่อนไหวของงวด {period}")
    open_map = {o.product_id: o.qty for o in openings}
    pname = {p.id: p.name for p in session.exec(select(Product)).all()}

    pids = sorted(set(list(open_map) + [mv.product_id for mv in moves]))
    per_product = []
    for pid in pids:
        ms = [mv for mv in moves if mv.product_id == pid]
        open_q = open_map.get(pid, 0)
        in_q = sum(mv.qty for mv in ms if mv.qty > 0)
        out_q = sum(-mv.qty for mv in ms if mv.qty < 0 and mv.move_type == MoveType.issue)
        other = sum(mv.qty for mv in ms if mv.move_type in (MoveType.damage, MoveType.adjust, MoveType.ret))
        if open_q == 0 and not in_q and not out_q and not other:
            continue
        per_product.append({
            "id": pid, "name": pname.get(pid, pid), "open": open_q,
            "in": in_q, "out": out_q, "other": other, "close": open_q + in_q - out_q + other,
        })

    tot_in = sum(mv.qty for mv in moves if mv.qty > 0)
    tot_out = sum(-mv.qty for mv in moves if mv.qty < 0 and mv.move_type == MoveType.issue)
    tot_dmg = sum(-mv.qty for mv in moves if mv.move_type == MoveType.damage)

    ledger = [{
        "date": mv.date, "doc": mv.doc, "id": mv.product_id,
        "name": pname.get(mv.product_id, mv.product_id), "type": mv.move_type.value, "qty": mv.qty,
    } for mv in moves]

    return {
        "period": period, "label": _period_label(period),
        "totals": {"in": tot_in, "out": tot_out, "damaged": tot_dmg, "count": len(moves)},
        "perProduct": per_product, "ledger": ledger,
    }
