"""รายงาน (D-01…D-03) — คืน JSON ด้วยชื่อฟิลด์ย่อแบบหน้าบ้าน

D-01 /api/reports/sales?year=2569        รายงานการขายรายเดือน/รายปี
D-02 /api/reports/stock?role=owner        รายงานสินค้าในสต็อก (snapshot)
D-03 /api/reports/movement/months         รายการเดือนที่มีข้อมูลเคลื่อนไหว
     /api/reports/movement?period=2569-11  รายงานความเคลื่อนไหวสต็อกรายเดือน
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import MoveType, Product, Role, SalesByMonth, StockMovement, StockOpening, User
from ..security import get_current_user, has_role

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
def sales_report(year: int = 2569, session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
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


# ---------- D-01b เปรียบเทียบยอดขายย้อนหลัง 3 ปี ----------
@router.get("/compare")
def sales_compare(years: int = 3, session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    """เปรียบเทียบยอดขาย/จำนวนออเดอร์รายปี ย้อนหลัง N ปี (ค่าเริ่มต้น 3 ปี) + เทียบ YoY"""
    all_years = session.exec(select(SalesByMonth.year).distinct()).all()
    yr_list = sorted(set(all_years), reverse=True)[:years]
    yr_list = sorted(yr_list)                     # เรียงจากเก่า→ใหม่ เพื่อคำนวณ YoY
    if not yr_list:
        raise HTTPException(404, "ไม่มีข้อมูลยอดขาย")

    out, prev_total = [], 0.0
    for yr in yr_list:
        rows = session.exec(select(SalesByMonth).where(SalesByMonth.year == yr).order_by(SalesByMonth.month)).all()
        active = [r for r in rows if r.amount > 0 or r.orders > 0]
        total = _r2(sum(r.amount for r in active))
        orders = sum(r.orders for r in active)
        out.append({
            "year": yr,
            "months": [next((r.amount for r in rows if r.month == mo), 0) for mo in range(12)],
            "total": total, "orders": orders,
            "avg": _r2(total / orders) if orders else 0,
            "yoy": _r2((total - prev_total) / prev_total * 100) if prev_total else None,
        })
        prev_total = total

    return {"labels": MONTH12, "years": out}


# ---------- D-02 รายงานสินค้าในสต็อก ----------
@router.get("/stock")
def stock_report(session: Session = Depends(get_session), user: User = Depends(get_current_user)) -> dict:
    products = session.exec(select(Product)).all()
    can_cost = has_role(user, Role.owner)    # เฉพาะผู้มีสิทธิ์เจ้าของเห็นต้นทุน (รองรับผู้ใช้หลายสิทธิ์)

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
def movement_months(session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> list[dict]:
    periods = session.exec(select(StockMovement.period).distinct()).all()
    keys = sorted(set(periods), reverse=True)      # ใหม่สุดก่อน
    return [{"key": k, "label": _period_label(k)} for k in keys]


def _move_split(ms: list[StockMovement]) -> tuple[int, int, int]:
    """แยกความเคลื่อนไหวเป็น รับเข้า / จ่ายออก / ปรับ-ชำรุด-ส่งคืน (ไม่ทับกัน)
    - in  = รับเข้า (receive) เท่านั้น
    - out = จ่ายออก (issue)
    - other = ปรับปรุง + ชำรุด + ส่งคืน (คิดตามเครื่องหมายของ qty)
    คงเหลือ = ยกมา + in − out + other
    """
    in_q = sum(mv.qty for mv in ms if mv.move_type == MoveType.receive)
    out_q = sum(-mv.qty for mv in ms if mv.move_type == MoveType.issue)
    other = sum(mv.qty for mv in ms if mv.move_type in (MoveType.adjust, MoveType.damage, MoveType.ret))
    return in_q, out_q, other


@router.get("/movement")
def movement_report(period: str = "2569-11", session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    all_moves = session.exec(select(StockMovement)).all()
    all_open = session.exec(select(StockOpening)).all()
    periods = sorted({mv.period for mv in all_moves} | {o.period for o in all_open})   # เก่า→ใหม่
    if period not in periods:
        raise HTTPException(404, f"ไม่มีข้อมูลความเคลื่อนไหวของงวด {period}")
    pname = {p.id: p.name for p in session.exec(select(Product)).all()}

    # ----- ยกยอดอัตโนมัติ: เดินยอดจากงวดแรกจนถึงงวดที่ขอ -----
    # งวดแรกสุดใช้ "ยอดยกมา" จากตาราง StockOpening เป็นค่าตั้งต้น
    # งวดถัด ๆ ไป: ยอดยกมา = คงเหลือสิ้นงวดก่อนหน้า (carry forward)
    base_period = periods[0]
    running = {o.product_id: o.qty for o in all_open if o.period == base_period}
    idx = periods.index(period)
    opening: dict[str, int] = {}
    for p in periods[: idx + 1]:
        opening = dict(running)                        # ต้นงวด p = ยอดสะสมที่ยกมา
        for mv in (m for m in all_moves if m.period == p):   # ปิดงวด p เพื่อยกไปงวดถัดไป
            running[mv.product_id] = running.get(mv.product_id, 0) + mv.qty

    moves = [mv for mv in all_moves if mv.period == period]
    prev_period = periods[idx - 1] if idx > 0 else None

    pids = sorted(set(list(opening) + [mv.product_id for mv in moves]))
    per_product = []
    for pid in pids:
        ms = [mv for mv in moves if mv.product_id == pid]
        open_q = opening.get(pid, 0)
        in_q, out_q, other = _move_split(ms)
        if open_q == 0 and not in_q and not out_q and not other:
            continue
        per_product.append({
            "id": pid, "name": pname.get(pid, pid), "open": open_q,
            "in": in_q, "out": out_q, "other": other, "close": open_q + in_q - out_q + other,
        })

    tot_in, tot_out, _o = _move_split(moves)
    tot_dmg = sum(-mv.qty for mv in moves if mv.move_type == MoveType.damage)
    tot_open = sum(r["open"] for r in per_product)
    tot_close = sum(r["close"] for r in per_product)

    ledger = [{
        "date": mv.date, "doc": mv.doc, "id": mv.product_id,
        "name": pname.get(mv.product_id, mv.product_id), "type": mv.move_type.value, "qty": mv.qty,
    } for mv in moves]

    return {
        "period": period, "label": _period_label(period),
        "prevPeriod": prev_period, "prevLabel": _period_label(prev_period) if prev_period else None,
        "totals": {"in": tot_in, "out": tot_out, "damaged": tot_dmg, "count": len(moves),
                   "open": tot_open, "close": tot_close},
        "perProduct": per_product, "ledger": ledger,
    }
