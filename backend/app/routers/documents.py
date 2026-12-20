"""B-09 ใบเสร็จรับเงิน/ใบกำกับภาษี (เอกสาร A4) — คืนข้อมูลเอกสารรายใบจากฐานข้อมูล

ใช้สร้างหน้ากระดาษ A4 ที่หน้าบ้าน (ใบเสนอราคา/ใบแจ้งหนี้/ใบเสร็จ ใช้โครงเดียวกัน)
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import Company, Customer, Document, Installment, Order, OrderLine, Product, User
from ..security import get_current_user

router = APIRouter(prefix="/api/documents", tags=["documents"])


def r2(x: float) -> float:
    return round(x + 1e-9, 2)


@router.get("/{no}")
def get_document(no: str, session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    """คืนข้อมูลสำหรับพิมพ์เอกสาร A4: บริษัท + ลูกค้า + รายการ + ยอดรวม (VAT)"""
    doc = session.exec(select(Document).where(Document.no == no)).first()
    if not doc:
        raise HTTPException(404, f"ไม่พบเอกสาร {no}")

    order = session.get(Order, doc.order_id)
    customer = session.get(Customer, order.customer_id) if order else None
    company = session.exec(select(Company)).first()

    # ยอดก่อน/หลัง VAT: ถ้าเป็นเอกสารภาษีมีค่าเก็บไว้แล้ว ไม่งั้นแตกจากยอดรวม (ราคารวม VAT)
    total = doc.amount or 0.0
    before = doc.before_vat if doc.before_vat is not None else r2(total / 1.07)
    vat = doc.vat if doc.vat is not None else r2(total - before)

    # รายการสินค้าของออเดอร์
    lines_db = session.exec(select(OrderLine).where(OrderLine.order_id == doc.order_id)).all()
    goods = []
    for ln in lines_db:
        p = session.get(Product, ln.product_id)
        goods.append({
            "p": ln.product_id, "name": p.name if p else ln.product_id, "per": p.per if p else "",
            "qty": ln.qty, "price": ln.price, "amount": r2(ln.qty * ln.price),
        })
    goods_sub = r2(sum(g["amount"] for g in goods))

    # ถ้ามูลค่าสินค้ารวมตรงกับยอดก่อน VAT ของเอกสาร → ลงรายการสินค้าเต็ม
    # ถ้าไม่ตรง (เช่น เก็บเป็นงวด 50%) → สรุปเป็นบรรทัดเดียวอ้างอิงออเดอร์ ให้ยอดตรงกับเอกสาร
    if goods and abs(goods_sub - before) < 0.01:
        lines = [{**g, "seq": i + 1} for i, g in enumerate(goods)]
    else:
        names = "、".join(g["name"] for g in goods) if goods else ""
        lines = [{
            "seq": 1, "p": None, "name": f"{doc.doc_type} · อ้างอิงออเดอร์ {doc.order_id}",
            "per": names, "qty": None, "price": None, "amount": before,
        }]

    # หมายเหตุการชำระ: หางวดที่อ้างถึงเลขเอกสารนี้ (ใช้ข้อความ info ของงวด)
    paid_note = None
    ref_inst = None
    if doc.is_tax:
        for inst in session.exec(select(Installment).where(Installment.order_id == doc.order_id)).all():
            if inst.info and no in inst.info:
                paid_note = inst.info
                ref_inst = inst.name
                break

    return {
        "no": doc.no, "type": doc.doc_type, "date": doc.date, "isTax": doc.is_tax, "mail": doc.mail_status,
        "company": ({"name": company.name, "branch": company.branch, "addr": company.address,
                     "tax": company.tax_id, "tel": company.tel} if company else None),
        "customer": ({"name": customer.name, "addr": customer.address, "tax": customer.tax_id,
                      "branch": customer.branch} if customer else None),
        "order": ({"id": order.id, "term": order.term.value} if order else None),
        "lines": lines,
        "totals": {"sub": before, "discount": 0.0, "before": before, "vat": vat, "total": total},
        "ref": ref_inst, "paidNote": paid_note,
    }
