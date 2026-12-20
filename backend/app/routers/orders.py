"""B-02/B-05 ออเดอร์และเอกสาร + B-06/B-08 ยืนยันรับเงินและออกเอกสารภาษี

หมายเหตุ: endpoint เหล่านี้คืน JSON โดยใช้ "ชื่อฟิลด์ย่อ" ให้ตรงกับหน้าบ้าน (src/types.ts)
เช่น cust, st, pays, dl, docs, hist เพื่อให้หน้าบ้านเสียบใช้ได้ทันที
"""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import (
    Claim, Customer, DeliveryRound, Document, Installment, Order, OrderHistory,
    OrderLine, OrderStatus, PayState, Product, Role, ShipAddress, User,
)
from ..schemas import PaymentRequest
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/api/orders", tags=["orders"])
sales_only = require_roles(Role.sales)

CHANNEL_TH = {"cash": "เงินสด", "transfer": "โอนเงิน", "cheque": "เช็ค"}


def r2(x: float) -> float:
    return round(x + 1e-9, 2)


def next_doc_no(session: Session, prefix: str) -> str:
    """ออกเลขเอกสารถัดไป เช่น TX-256911-0006 (หลังบ้านจริงควรใช้ sequence ในฐานข้อมูล)"""
    rows = session.exec(select(Document).where(Document.no.like(f"{prefix}-256911-%"))).all()
    mx = 0
    for d in rows:
        try:
            mx = max(mx, int(d.no.split("-")[-1]))
        except ValueError:
            pass
    return f"{prefix}-256911-{mx + 1:04d}"


# ---------- ตัวแปลงรูปข้อมูล → ชื่อฟิลด์ย่อแบบหน้าบ้าน ----------
def _lines(session: Session, oid: str):
    return session.exec(select(OrderLine).where(OrderLine.order_id == oid)).all()


def order_core(session: Session, o: Order) -> dict:
    """รูป Order ของหน้าบ้าน: {id, cust, date, exp, lines, qty, sent, total, term, paid, st}"""
    return {
        "id": o.id, "cust": o.customer_id, "date": o.order_date, "exp": o.exp_date,
        "lines": [{"p": ln.product_id, "q": ln.qty, "price": ln.price} for ln in _lines(session, o.id)],
        "qty": o.qty, "sent": o.sent, "total": o.total, "term": o.term.value, "paid": o.paid, "st": o.status.value,
    }


def ser_customer(session: Session, cid: str) -> dict | None:
    c = session.get(Customer, cid)
    if not c:
        return None
    ships = session.exec(select(ShipAddress).where(ShipAddress.customer_id == cid)).all()
    return {
        "id": c.id, "name": c.name, "type": c.ctype.value, "branch": c.branch,
        "tax": c.tax_id, "addr": c.address, "email": c.email,
        "ships": [{"n": s.name, "addr": s.address, "c": s.contact, "p": s.phone} for s in ships],
    }


@router.get("")
def list_orders(
    session: Session = Depends(get_session),
    status: OrderStatus | None = None,
    customer: str | None = None,
    _: User = Depends(get_current_user),
) -> list[dict]:
    rows = session.exec(select(Order)).all()
    if status:
        rows = [o for o in rows if o.status == status]
    if customer:
        rows = [o for o in rows if o.customer_id == customer]
    out = []
    for o in rows:
        c = session.get(Customer, o.customer_id)
        out.append({**order_core(session, o), "custName": c.name if c else o.customer_id})
    return out


@router.get("/{order_id}")
def get_order(order_id: str, session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    """คืน Order + OrderDetail รวมกัน ด้วยคีย์แบบหน้าบ้าน (pays, dl, rounds, docs, claims, hist ...)"""
    o = session.get(Order, order_id)
    if not o:
        raise HTTPException(404, f"ไม่พบออเดอร์ {order_id}")

    def rows(model):
        return session.exec(select(model).where(model.order_id == order_id)).all()

    pays = [{"n": i.name, "amt": i.amount, "st": i.state.value, "info": i.info}
            for i in sorted(rows(Installment), key=lambda x: x.seq)]
    dl = [{"p": ln.product_id, "q": ln.qty, "sent": ln.sent, "res": ln.reserved} for ln in _lines(session, order_id)]
    rounds = [{"dn": r.dn, "r": r.label, "date": r.date, "q": r.qty, "st": r.state.value} for r in rows(DeliveryRound)]
    docs = [{"no": d.no, "t": d.doc_type, "date": d.date, "amt": d.amount,
             "before": d.before_vat, "vat": d.vat, "tax": d.is_tax, "mail": d.mail_status} for d in rows(Document)]
    claims = [{"no": c.no, "p": c.product_id, "q": c.qty, "by": c.reported_by, "date": c.date, "st": c.state}
              for c in rows(Claim)]
    hist = [[h.at, h.user, h.action] for h in rows(OrderHistory)]

    return {
        **order_core(session, o),
        "customer": ser_customer(session, o.customer_id),
        "pays": pays, "dl": dl, "rounds": rounds, "docs": docs, "claims": claims, "hist": hist,
        "claimUntil": o.claim_until, "claimOpen": o.claim_open,
        "note": o.note, "cancelNote": o.cancel_note, "over": o.overpaid,
    }


@router.post("/{order_id}/payments")
def confirm_payment(order_id: str, body: PaymentRequest, session: Session = Depends(get_session), _: User = Depends(sales_only)) -> dict:
    """ยืนยันรับเงินของงวดที่ระบุ แล้วออกใบเสร็จรับเงิน/ใบกำกับภาษี (ย้อนกลับไม่ได้)

    กติกาที่บังคับที่หลังบ้าน: ออกเลขเอกสาร + คำนวณ VAT + ตัด/จองสต็อก ในทรานแซกชันเดียว
    """
    o = session.get(Order, order_id)
    if not o:
        raise HTTPException(404, f"ไม่พบออเดอร์ {order_id}")
    inst = session.exec(
        select(Installment).where(Installment.order_id == order_id, Installment.seq == body.installment_seq)
    ).first()
    if not inst:
        raise HTTPException(404, "ไม่พบงวดการชำระที่ระบุ")
    if inst.state == PayState.paid:
        raise HTTPException(409, "งวดนี้รับเงินครบแล้ว")
    if body.channel not in CHANNEL_TH:
        raise HTTPException(422, "ช่องทางไม่ถูกต้อง (cash/transfer/cheque)")

    date = body.date or datetime.now().strftime("%d/%m/%Y")
    recv = r2(body.amount)

    # เช็ค: ตั้งสถานะรอผ่านบัญชี ยังไม่ออกใบเสร็จ ยังไม่ปลดล็อก (OI-10)
    if body.channel == "cheque":
        inst.state = PayState.cheque
        inst.info = f"รับเช็ค {date} · รอผ่านบัญชี (ยังไม่ปลดล็อก)"
        session.add(inst)
        session.add(OrderHistory(order_id=order_id, at=date, user="ระบบ",
                                 action=f"บันทึกรับเช็คงวด {inst.name} รอผ่านบัญชี"))
        session.commit()
        return {"docs": [], "unlocked": False, "st": o.status.value, "message": "บันทึกเช็ค รอผ่านบัญชี"}

    # ออกใบเสร็จรับเงิน/ใบกำกับภาษี โดยคำนวณ VAT แยกจากยอดรับจริง
    before = r2(recv / 1.07)
    vat = r2(recv - before)
    tx_no = next_doc_no(session, "TX")
    session.add(Document(order_id=order_id, no=tx_no, doc_type="ใบเสร็จรับเงิน/ใบกำกับภาษี",
                         date=date, amount=recv, before_vat=before, vat=vat, is_tax=True,
                         mail_status="รอส่ง · ครบกำหนด 2 วันทำการ"))

    got = min(recv, inst.amount)
    if recv >= inst.amount:
        inst.state = PayState.paid
        inst.info = f"รับแล้ว {date} · {CHANNEL_TH[body.channel]} · {tx_no}"
    else:
        inst.state = PayState.partial
        inst.info = f"รับแล้ว {recv:.2f} · ค้าง {inst.amount - recv:.2f}"
    if recv > inst.amount:
        o.overpaid = r2(o.overpaid + recv - inst.amount)
    o.paid = r2(o.paid + got)

    # ปลดล็อกการจัดส่งเมื่อรับงวดแรกครบ (pending -> ready) + จองสต็อกตามบรรทัด
    unlocked = False
    first = session.exec(
        select(Installment).where(Installment.order_id == order_id, Installment.seq == 0)
    ).first()
    if o.status == OrderStatus.pending and first and first.state == PayState.paid:
        o.status = OrderStatus.ready
        unlocked = True
        o.note = "ปลดล็อกการจัดส่งแล้ว · สินค้าเข้าคิวจัดเตรียม (C-08)"
        for ln in _lines(session, order_id):
            p = session.get(Product, ln.product_id)
            take = min(ln.qty, p.available) if p else 0
            if p and take:
                p.reserved += take
                p.available -= take
                session.add(p)
            ln.reserved += take
            session.add(ln)

    session.add(inst)
    session.add(o)
    session.add(OrderHistory(order_id=order_id, at=date, user="ระบบ",
                             action=f"ยืนยันรับเงิน {inst.name} ({CHANNEL_TH[body.channel]} {recv:.2f}) · ออก {tx_no}"))
    session.commit()
    return {"docs": [tx_no], "unlocked": unlocked, "st": o.status.value, "taxInvoice": tx_no}
