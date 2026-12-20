"""งานคลังสินค้า (SD-03) — รับเข้า / ปรับปรุงยอด / บันทึกเคลม + Audit Log

กติกาที่บังคับที่หลังบ้าน:
- ทุกการเคลื่อนไหวต้องมี "เหตุผล/หมายเหตุ" และ "ผู้ตรวจเช็ค" (ยกเว้นหมายเหตุของการรับเข้า)
- กันสต็อกติดลบ (ปรับลด/เคลมของเสียเกินยอดคงเหลือ = ระงับ)
- ลง Audit Log ทุกครั้ง (STOCK_IN / ADJUST_ADD / ADJUST_SUBTRACT / CLAIM_RESTOCK / CLAIM_DAMAGED)
"""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import AuditLog, AuditType, Product, Role, User
from ..schemas import ClaimRequest, StockAdjustRequest, StockInRequest
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/api/stock", tags=["stock"])
wh_only = require_roles(Role.wh)

TH_MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]


def now_ts() -> str:
    d = datetime.now()
    return f"{d.day} {TH_MON[d.month - 1]} {d.year + 543} {d.strftime('%H:%M')}"


def ser_product(p: Product) -> dict:
    return {
        "id": p.id, "name": p.name, "cat": p.category, "per": p.per, "price": p.price,
        "onhand": p.onhand, "res": p.reserved, "avail": p.available, "rop": p.reorder_point,
        "dmg": p.damaged, "cost": p.cost, "status": p.status.value, "note": p.note,
    }


def ser_log(l: AuditLog) -> dict:
    return {
        "id": l.id, "at": l.at, "type": l.log_type.value, "product_id": l.product_id,
        "qty_change": l.qty_change, "doc_no": l.doc_no, "reason": l.reason,
        "checker_name": l.checker_name, "actor": l.actor,
    }


@router.get("/logs")
def list_logs(session: Session = Depends(get_session), product_id: str | None = None,
              limit: int = 100, _: User = Depends(get_current_user)) -> list[dict]:
    rows = session.exec(select(AuditLog)).all()
    if product_id:
        rows = [l for l in rows if l.product_id == product_id]
    rows = sorted(rows, key=lambda x: x.id or 0, reverse=True)[:limit]
    return [ser_log(l) for l in rows]


@router.post("/receive")
def stock_in(body: StockInRequest, session: Session = Depends(get_session), user: User = Depends(wh_only)) -> dict:
    """3.1 รับสินค้าเข้าคลัง (+Stock In)"""
    p = session.get(Product, body.product_id)
    if not p:
        raise HTTPException(404, f"ไม่พบสินค้า {body.product_id}")
    if body.qty <= 0:
        raise HTTPException(422, "จำนวนรับเข้าต้องมากกว่า 0")
    if not body.checker_name or not body.checker_name.strip():
        raise HTTPException(422, "กรุณาระบุชื่อผู้ตรวจเช็ค")
    p.onhand += body.qty
    p.available = p.onhand - p.reserved
    session.add(p)
    session.add(AuditLog(at=now_ts(), log_type=AuditType.STOCK_IN, product_id=p.id, qty_change=body.qty,
                         reason=(body.note or "รับสินค้าเข้าคลัง"), checker_name=body.checker_name.strip(),
                         actor=user.full_name))
    session.commit()
    session.refresh(p)
    return {"product": ser_product(p), "message": f"รับเข้า {body.qty} แพ็ค · คงเหลือใหม่ {p.onhand}"}


@router.post("/adjust")
def stock_adjust(body: StockAdjustRequest, session: Session = Depends(get_session), user: User = Depends(wh_only)) -> dict:
    """3.2 ปรับปรุงยอดสต็อก (Stock Adjustment) — add / subtract / set"""
    p = session.get(Product, body.product_id)
    if not p:
        raise HTTPException(404, f"ไม่พบสินค้า {body.product_id}")
    if body.mode not in ("add", "subtract", "set"):
        raise HTTPException(422, "โหมดไม่ถูกต้อง (add/subtract/set)")
    if not body.reason or not body.reason.strip():
        raise HTTPException(422, "กรุณาระบุเหตุผลการปรับปรุง")
    if not body.checker_name or not body.checker_name.strip():
        raise HTTPException(422, "กรุณาระบุชื่อผู้ตรวจเช็ค")

    old = p.onhand
    if body.mode == "add":
        new = old + body.qty
    elif body.mode == "subtract":
        new = old - body.qty
    else:  # set
        new = body.qty
    if new < 0:
        raise HTTPException(409, "ยอดคงเหลือหลังปรับปรุงต้องไม่ติดลบ")

    change = new - old
    p.onhand = new
    p.available = p.onhand - p.reserved
    session.add(p)
    log_type = AuditType.ADJUST_ADD if change >= 0 else AuditType.ADJUST_SUBTRACT
    session.add(AuditLog(at=now_ts(), log_type=log_type, product_id=p.id, qty_change=change,
                         reason=body.reason.strip(), checker_name=body.checker_name.strip(), actor=user.full_name))
    session.commit()
    session.refresh(p)
    return {"product": ser_product(p), "change": change, "message": f"ปรับยอดจาก {old} เป็น {new} ({change:+d})"}


@router.post("/claim")
def stock_claim(body: ClaimRequest, session: Session = Depends(get_session), user: User = Depends(wh_only)) -> dict:
    """3.4 บันทึกเคลมสินค้าตีกลับ — restock (คืนพร้อมขาย) / damaged (ตัดของเสีย)"""
    p = session.get(Product, body.product_id)
    if not p:
        raise HTTPException(404, f"ไม่พบสินค้า {body.product_id}")
    if body.kind not in ("restock", "damaged"):
        raise HTTPException(422, "ประเภทเคลมไม่ถูกต้อง (restock/damaged)")
    if body.qty <= 0:
        raise HTTPException(422, "จำนวนเคลมต้องมากกว่า 0")
    if not body.reason or not body.reason.strip():
        raise HTTPException(422, "กรุณาระบุเหตุผลการเคลม")
    if not body.checker_name or not body.checker_name.strip():
        raise HTTPException(422, "กรุณาระบุชื่อผู้ตรวจเช็ค")

    if body.kind == "restock":
        p.onhand += body.qty
        p.available = p.onhand - p.reserved
        log_type, change = AuditType.CLAIM_RESTOCK, body.qty
        msg = f"คืนสต็อกพร้อมขาย {body.qty} แพ็ค · คงเหลือ {p.onhand}"
    else:  # damaged
        if body.qty > p.onhand:
            raise HTTPException(409, "จำนวนของเสียมากกว่ายอดคงเหลือ")
        p.onhand -= body.qty
        p.available = p.onhand - p.reserved
        p.damaged += body.qty
        log_type, change = AuditType.CLAIM_DAMAGED, -body.qty
        msg = f"ตัดของเสีย {body.qty} แพ็ค · คงเหลือ {p.onhand} · ชำรุดรวม {p.damaged}"
    session.add(p)
    session.add(AuditLog(at=now_ts(), log_type=log_type, product_id=p.id, qty_change=change,
                         reason=body.reason.strip(), checker_name=body.checker_name.strip(), actor=user.full_name))
    session.commit()
    session.refresh(p)
    return {"product": ser_product(p), "message": msg}
