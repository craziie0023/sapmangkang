"""เอกสารธุรกิจ (SD-01/02) — สายงาน QT -> INV -> RE -> DO + ยกเลิก/คืนสต็อก

กติกาที่บังคับที่หลังบ้าน:
- ออก INV = ตัดสต็อกทันที (STOCK_OUT) + ล็อก VAT (snapshot) + กันสต็อกติดลบ
- เงื่อนไขการค้า pay_first: INV -> RE -> DO ; ship_first: INV -> DO -> RE
- ยกเลิก (Void) ต้องมีสาเหตุ ถ้าเอกสารตัดสต็อกแล้วจะบวกสต็อกคืน (VOID_RETURN)
"""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import (
    AuditLog, AuditType, BizDoc, BizDocLine, BizPaper, Company, Customer, DealStatus,
    DocType, Product, Role, TradeTerm, User,
)
from ..schemas import CustomerCreate, InvoiceCreate, InvoiceFromQuote, IssueRequest, QuoteCreate, VoidRequest
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/api/biz", tags=["biz-documents"])
sales_only = require_roles(Role.sales)      # ออกใบเสนอราคา/ใบแจ้งหนี้/ใบเสร็จ/ยกเลิก = ฝ่ายขาย
wh_only = require_roles(Role.wh)            # ออกใบส่งของ = ฝ่ายคลัง
driver_only = require_roles(Role.driver)   # ยืนยันส่งของสำเร็จ = ฝ่ายจัดส่ง
sales_or_owner = require_roles(Role.sales, Role.owner)   # จัดการลูกค้า = ฝ่ายขาย + เจ้าของกิจการ

TH_MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]

STATUS_LABEL = {
    DealStatus.quote_pending: "รอการตัดสินใจ",
    DealStatus.inv_await_pay: "รอชำระเงิน (ก่อนส่งของ)",
    DealStatus.inv_await_ship: "รอจัดส่ง (เครดิตส่งของก่อน)",
    DealStatus.paid_await_ship: "ชำระเงินแล้ว / รอคลังจัดส่ง",
    DealStatus.out_for_delivery: "กำลังนำส่ง (รอฝ่ายจัดส่งยืนยัน)",
    DealStatus.shipped_await_pay: "จัดส่งแล้ว / รอชำระเงิน",
    DealStatus.completed: "เสร็จสิ้น",
    DealStatus.void: "ยกเลิก",
}
DOCTYPE_LABEL = {
    DocType.QT: "ใบเสนอราคา", DocType.INV: "ใบแจ้งหนี้",
    DocType.RE: "ใบเสร็จรับเงิน", DocType.DO: "ใบส่งของ",
}


def r2(x: float) -> float:
    return round(x + 1e-9, 2)


def now_th() -> str:
    d = datetime.now()
    return f"{d.day} {TH_MON[d.month - 1]} {d.year + 543}"


def now_ts() -> str:
    d = datetime.now()
    return f"{d.day} {TH_MON[d.month - 1]} {d.year + 543} {d.strftime('%H:%M')}"


def period() -> str:
    d = datetime.now()
    return f"{d.year + 543}{d.month:02d}"


def next_no(session: Session, doc_type: DocType) -> str:
    prefix = doc_type.value
    per = period()
    rows = session.exec(select(BizPaper).where(BizPaper.no.like(f"{prefix}-{per}-%"))).all()
    mx = 0
    for p in rows:
        try:
            mx = max(mx, int(p.no.split("-")[-1]))
        except ValueError:
            pass
    return f"{prefix}-{per}-{mx + 1:04d}"


def _lines(session: Session, deal_no: str):
    return session.exec(select(BizDocLine).where(BizDocLine.deal_no == deal_no)).all()


def _papers(session: Session, deal_no: str):
    return session.exec(select(BizPaper).where(BizPaper.deal_no == deal_no)).all()


def _latest_paper(session: Session, deal_no: str, doc_type: DocType) -> str | None:
    rows = [p for p in _papers(session, deal_no) if p.doc_type == doc_type]
    return rows[-1].no if rows else None


def _build_lines(session: Session, lines_in) -> tuple[list[dict], float]:
    """คำนวณบรรทัดสินค้า + subtotal (ก่อน VAT)"""
    out, subtotal = [], 0.0
    for ln in lines_in:
        p = session.get(Product, ln.product_id)
        if not p:
            raise HTTPException(404, f"ไม่พบสินค้า {ln.product_id}")
        price = ln.unit_price if ln.unit_price is not None else p.price
        amount = r2(price * ln.qty - (ln.discount or 0))
        subtotal += amount
        out.append({"product_id": ln.product_id, "qty": ln.qty, "unit_price": price,
                    "discount": ln.discount or 0, "amount": amount})
    return out, r2(subtotal)


def ser_deal(session: Session, d: BizDoc, full: bool = False, cust_map: dict | None = None) -> dict:
    c = cust_map.get(d.customer_id) if cust_map is not None else session.get(Customer, d.customer_id)
    base = {
        "no": d.no, "customer_id": d.customer_id, "custName": c.name if c else d.customer_id,
        "trade_term": d.trade_term.value if d.trade_term else None,
        "status": d.status.value, "statusLabel": STATUS_LABEL[d.status],
        "date": d.created_date, "vat_rate": d.vat_rate,
        "subtotal": d.subtotal, "vat": d.vat, "grand_total": d.grand_total,
        "is_stock_deducted": d.is_stock_deducted, "void_reason": d.void_reason, "created_by": d.created_by,
    }
    if not full:
        return base
    lines = []
    for ln in _lines(session, d.no):
        p = session.get(Product, ln.product_id)
        lines.append({"product_id": ln.product_id, "name": p.name if p else ln.product_id,
                      "per": p.per if p else "", "qty": ln.qty, "unit_price": ln.unit_price,
                      "discount": ln.discount, "amount": ln.amount})
    papers = [{"no": p.no, "doc_type": p.doc_type.value, "typeLabel": DOCTYPE_LABEL[p.doc_type],
               "date": p.date, "source_no": p.source_no, "amount": p.amount, "created_by": p.created_by}
              for p in _papers(session, d.no)]
    cust = c
    base["customer"] = ({"id": cust.id, "name": cust.name, "type": cust.ctype.value, "branch": cust.branch,
                         "tax": cust.tax_id, "addr": cust.address, "email": cust.email} if cust else None)
    base["lines"] = lines
    base["papers"] = papers
    return base


# ---------- ลูกค้า (สำหรับ dropdown ตอนสร้างเอกสาร + หน้าจัดการลูกค้า) ----------
def _ser_customer(c: Customer) -> dict:
    return {"id": c.id, "name": c.name, "branch": c.branch, "tax": c.tax_id,
            "addr": c.address, "tel": getattr(c, "tel", "") or "", "email": c.email,
            "type": c.ctype.value, "vat_out": getattr(c, "vat_out", 7.0)}


@router.get("/customers")
def list_customers(session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> list[dict]:
    rows = session.exec(select(Customer)).all()
    return [_ser_customer(c) for c in sorted(rows, key=lambda x: x.id)]


def _next_customer_id(session: Session) -> str:
    mx = 0
    for c in session.exec(select(Customer)).all():
        try:
            mx = max(mx, int(c.id.split("-")[-1]))
        except ValueError:
            pass
    return f"C-{mx + 1:03d}"


@router.post("/customers", status_code=201)
def create_customer(body: CustomerCreate, session: Session = Depends(get_session), _: User = Depends(sales_or_owner)) -> dict:
    """เพิ่มลูกค้าใหม่ — ฝ่ายขายและเจ้าของกิจการ"""
    if not body.name or not body.name.strip():
        raise HTTPException(422, "กรุณาระบุชื่อบริษัท / ลูกค้า")
    cid = _next_customer_id(session)
    cust = Customer(
        id=cid, name=body.name.strip(), ctype=body.ctype, branch=(body.branch or "สำนักงานใหญ่").strip(),
        tax_id=(body.tax_id or "").strip(), address=(body.address or "").strip(),
        email=(body.email or "").strip(), tel=(body.tel or "").strip(), vat_out=body.vat_out or 7.0,
    )
    session.add(cust)
    session.commit()
    session.refresh(cust)
    return _ser_customer(cust)


# ---------- รายการ / รายละเอียด ----------
@router.get("")
def list_deals(session: Session = Depends(get_session), status: DealStatus | None = None,
               customer: str | None = None, _: User = Depends(get_current_user)) -> list[dict]:
    rows = session.exec(select(BizDoc)).all()
    if status:
        rows = [d for d in rows if d.status == status]
    if customer:
        rows = [d for d in rows if d.customer_id == customer]
    cust_map = {c.id: c for c in session.exec(select(Customer)).all()}   # ดึงลูกค้าครั้งเดียว กัน N+1
    return [ser_deal(session, d, cust_map=cust_map) for d in rows]


# ---------- ข้อมูลสำหรับพิมพ์เอกสารรายใบ (QT/INV/RE/DO) เป็นกระดาษ A4 ----------
@router.get("/papers/{paper_no}")
def get_paper(paper_no: str, session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    """คืนข้อมูลเอกสาร 1 ใบ (ใบเสนอราคา/ใบแจ้งหนี้/ใบเสร็จรับเงิน/ใบส่งของ) สำหรับเรนเดอร์หน้ากระดาษ A4"""
    paper = session.exec(select(BizPaper).where(BizPaper.no == paper_no)).first()
    if not paper:
        raise HTTPException(404, f"ไม่พบเอกสาร {paper_no}")
    deal = session.get(BizDoc, paper.deal_no)
    if not deal:
        raise HTTPException(404, f"ไม่พบดีลต้นทางของเอกสาร {paper_no}")
    cust = session.get(Customer, deal.customer_id)
    company = session.exec(select(Company)).first()

    lines, total_discount = [], 0.0
    for i, ln in enumerate(_lines(session, deal.no)):
        p = session.get(Product, ln.product_id)
        total_discount += ln.discount or 0
        lines.append({"seq": i + 1, "product_id": ln.product_id,
                      "name": p.name if p else ln.product_id, "per": p.per if p else "",
                      "qty": ln.qty, "price": ln.unit_price, "discount": ln.discount or 0, "amount": ln.amount})

    is_tax = paper.doc_type in (DocType.INV, DocType.RE)   # ใบแจ้งหนี้/ใบเสร็จ = ใบกำกับภาษี
    return {
        "no": paper.no, "doc_type": paper.doc_type.value, "typeLabel": DOCTYPE_LABEL[paper.doc_type],
        "isTax": is_tax, "date": paper.date, "source_no": paper.source_no, "created_by": paper.created_by,
        "deal_no": deal.no, "status": deal.status.value, "statusLabel": STATUS_LABEL[deal.status],
        "isVoid": deal.status == DealStatus.void,
        "trade_term": deal.trade_term.value if deal.trade_term else None,
        "company": ({"name": company.name, "branch": company.branch, "addr": company.address,
                     "tax": company.tax_id, "tel": company.tel} if company else None),
        "customer": ({"name": cust.name, "addr": cust.address, "tax": cust.tax_id,
                      "branch": cust.branch} if cust else None),
        "lines": lines,
        "totals": {"sub": deal.subtotal, "discount": r2(total_discount), "before": deal.subtotal,
                   "vat": deal.vat, "vat_rate": deal.vat_rate, "total": deal.grand_total},
    }


@router.get("/{no}")
def get_deal(no: str, session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    d = session.get(BizDoc, no)
    if not d:
        raise HTTPException(404, f"ไม่พบเอกสาร {no}")
    return ser_deal(session, d, full=True)


# ---------- สร้างใบเสนอราคา (QT) ----------
@router.post("/quotes", status_code=201)
def create_quote(body: QuoteCreate, session: Session = Depends(get_session), user: User = Depends(sales_only)) -> dict:
    c = session.get(Customer, body.customer_id)
    if not c:
        raise HTTPException(404, f"ไม่พบลูกค้า {body.customer_id}")
    if not body.lines:
        raise HTTPException(422, "ต้องมีรายการสินค้าอย่างน้อย 1 รายการ")
    lines, subtotal = _build_lines(session, body.lines)
    rate = getattr(c, "vat_out", 7.0) or 0.0
    vat = r2(subtotal * rate / 100)
    grand = r2(subtotal + vat)
    date = body.date or now_th()
    no = next_no(session, DocType.QT)
    deal = BizDoc(no=no, customer_id=c.id, trade_term=None, status=DealStatus.quote_pending,
                  created_date=date, vat_rate=rate, subtotal=subtotal, vat=vat, grand_total=grand,
                  is_stock_deducted=False, created_by=user.full_name)
    session.add(deal)
    for ln in lines:
        session.add(BizDocLine(deal_no=no, **ln))
    session.add(BizPaper(deal_no=no, no=no, doc_type=DocType.QT, date=date, source_no=None,
                         amount=grand, created_by=user.full_name))
    session.commit()
    return ser_deal(session, deal, full=True)


# ---------- ตัดสต็อก + ออก INV (ใช้ร่วมกัน) ----------
def _issue_invoice(session: Session, deal: BizDoc, trade_term: TradeTerm, date: str, actor: str):
    # ตรวจสต็อกก่อน — ถ้าไม่พอ ระงับทั้งหมด (ไม่ตัดสต็อกจนติดลบ)
    lines = _lines(session, deal.no)
    for ln in lines:
        p = session.get(Product, ln.product_id)
        if not p or ln.qty > p.onhand:
            name = p.name if p else ln.product_id
            raise HTTPException(409, f"สต็อกสินค้าไม่เพียงพอ ({ln.product_id} {name}: ต้องการ {ln.qty} มี {p.onhand if p else 0})")
    # ผ่าน → ตัดสต็อกทันที + ลง Log STOCK_OUT
    for ln in lines:
        p = session.get(Product, ln.product_id)
        p.onhand -= ln.qty
        p.available = p.onhand - p.reserved
        session.add(p)
        session.add(AuditLog(at=now_ts(), log_type=AuditType.STOCK_OUT, product_id=ln.product_id,
                             qty_change=-ln.qty, doc_no=deal.no, reason="ตัดสต็อกตอนออกใบแจ้งหนี้", actor=actor))
    deal.trade_term = trade_term
    deal.is_stock_deducted = True
    deal.status = DealStatus.inv_await_pay if trade_term == TradeTerm.pay_first else DealStatus.inv_await_ship
    inv_no = next_no(session, DocType.INV)
    session.add(BizPaper(deal_no=deal.no, no=inv_no, doc_type=DocType.INV, date=date,
                         source_no=_latest_paper(session, deal.no, DocType.QT), amount=deal.grand_total,
                         created_by=actor))
    session.add(deal)


@router.post("/{no}/invoice")
def issue_invoice_from_quote(no: str, body: InvoiceFromQuote, session: Session = Depends(get_session), user: User = Depends(sales_only)) -> dict:
    deal = session.get(BizDoc, no)
    if not deal:
        raise HTTPException(404, f"ไม่พบเอกสาร {no}")
    if deal.status != DealStatus.quote_pending:
        raise HTTPException(409, "ออกใบแจ้งหนี้ได้เฉพาะใบเสนอราคาที่รอการตัดสินใจ")
    _issue_invoice(session, deal, body.trade_term, body.date or now_th(), user.full_name)
    session.commit()
    return ser_deal(session, deal, full=True)


@router.post("/invoices", status_code=201)
def create_invoice(body: InvoiceCreate, session: Session = Depends(get_session), user: User = Depends(sales_only)) -> dict:
    c = session.get(Customer, body.customer_id)
    if not c:
        raise HTTPException(404, f"ไม่พบลูกค้า {body.customer_id}")
    if not body.lines:
        raise HTTPException(422, "ต้องมีรายการสินค้าอย่างน้อย 1 รายการ")
    lines, subtotal = _build_lines(session, body.lines)
    # ตรวจสต็อกก่อน (atomic) — ถ้าไม่พอ ระงับทั้งหมด ไม่เขียนอะไรลงฐานข้อมูล
    for ln in lines:
        p = session.get(Product, ln["product_id"])
        if not p or ln["qty"] > p.onhand:
            name = p.name if p else ln["product_id"]
            raise HTTPException(409, f"สต็อกสินค้าไม่เพียงพอ ({ln['product_id']} {name}: ต้องการ {ln['qty']} มี {p.onhand if p else 0})")
    rate = getattr(c, "vat_out", 7.0) or 0.0
    vat = r2(subtotal * rate / 100)
    grand = r2(subtotal + vat)
    date = body.date or now_th()
    no = next_no(session, DocType.INV)
    status = DealStatus.inv_await_pay if body.trade_term == TradeTerm.pay_first else DealStatus.inv_await_ship
    deal = BizDoc(no=no, customer_id=c.id, trade_term=body.trade_term, status=status, created_date=date,
                  vat_rate=rate, subtotal=subtotal, vat=vat, grand_total=grand, is_stock_deducted=True,
                  created_by=user.full_name)
    session.add(deal)
    for ln in lines:
        session.add(BizDocLine(deal_no=no, **ln))
        p = session.get(Product, ln["product_id"])
        p.onhand -= ln["qty"]
        p.available = p.onhand - p.reserved
        session.add(p)
        session.add(AuditLog(at=now_ts(), log_type=AuditType.STOCK_OUT, product_id=ln["product_id"],
                             qty_change=-ln["qty"], doc_no=no, reason="ตัดสต็อกตอนออกใบแจ้งหนี้", actor=user.full_name))
    session.add(BizPaper(deal_no=no, no=no, doc_type=DocType.INV, date=date, source_no=None,
                         amount=grand, created_by=user.full_name))
    session.commit()
    return ser_deal(session, deal, full=True)


# ---------- ออกใบเสร็จรับเงิน (RE) ----------
@router.post("/{no}/receipt")
def issue_receipt(no: str, body: IssueRequest, session: Session = Depends(get_session), user: User = Depends(sales_only)) -> dict:
    deal = session.get(BizDoc, no)
    if not deal:
        raise HTTPException(404, f"ไม่พบเอกสาร {no}")
    if deal.status == DealStatus.void:
        raise HTTPException(409, "เอกสารถูกยกเลิกแล้ว")
    if deal.trade_term == TradeTerm.pay_first and deal.status == DealStatus.inv_await_pay:
        deal.status = DealStatus.paid_await_ship
        src = _latest_paper(session, no, DocType.INV)
    elif deal.trade_term == TradeTerm.ship_first and deal.status == DealStatus.shipped_await_pay:
        deal.status = DealStatus.completed
        src = _latest_paper(session, no, DocType.DO)
    else:
        raise HTTPException(409, "ยังออกใบเสร็จรับเงินในขั้นตอนนี้ไม่ได้")
    re_no = next_no(session, DocType.RE)
    session.add(BizPaper(deal_no=no, no=re_no, doc_type=DocType.RE, date=body.date or now_th(),
                         source_no=src, amount=deal.grand_total, created_by=user.full_name))
    session.add(deal)
    session.commit()
    return ser_deal(session, deal, full=True)


# ---------- ออกใบส่งของ (DO) = ฝ่ายคลังจัดของขึ้นรถ → ส่งต่อฝ่ายจัดส่ง ----------
@router.post("/{no}/delivery")
def issue_delivery(no: str, body: IssueRequest, session: Session = Depends(get_session), user: User = Depends(wh_only)) -> dict:
    deal = session.get(BizDoc, no)
    if not deal:
        raise HTTPException(404, f"ไม่พบเอกสาร {no}")
    if deal.status == DealStatus.void:
        raise HTTPException(409, "เอกสารถูกยกเลิกแล้ว")
    if deal.trade_term == TradeTerm.pay_first and deal.status == DealStatus.paid_await_ship:
        src = _latest_paper(session, no, DocType.RE)
    elif deal.trade_term == TradeTerm.ship_first and deal.status == DealStatus.inv_await_ship:
        src = _latest_paper(session, no, DocType.INV)
    else:
        raise HTTPException(409, "ยังออกใบส่งของในขั้นตอนนี้ไม่ได้")
    # ออกใบส่งของแล้วส่งต่อฝ่ายจัดส่ง (รอยืนยันส่งสำเร็จ)
    deal.status = DealStatus.out_for_delivery
    do_no = next_no(session, DocType.DO)
    session.add(BizPaper(deal_no=no, no=do_no, doc_type=DocType.DO, date=body.date or now_th(),
                         source_no=src, amount=deal.grand_total, created_by=user.full_name))
    session.add(deal)
    session.commit()
    return ser_deal(session, deal, full=True)


# ---------- ฝ่ายจัดส่งยืนยันส่งของสำเร็จ → เดินงานต่อ ----------
@router.post("/{no}/confirm-delivery")
def confirm_delivery(no: str, body: IssueRequest, session: Session = Depends(get_session), user: User = Depends(driver_only)) -> dict:
    deal = session.get(BizDoc, no)
    if not deal:
        raise HTTPException(404, f"ไม่พบเอกสาร {no}")
    if deal.status != DealStatus.out_for_delivery:
        raise HTTPException(409, "ยืนยันส่งของได้เฉพาะงานที่กำลังนำส่ง (ออกใบส่งของแล้ว)")
    # ship_first: ส่งแล้วรอฝ่ายขายเก็บเงิน/ออกใบเสร็จ · pay_first: จ่ายเงินแล้ว ส่งถึง = ปิดงาน
    deal.status = DealStatus.shipped_await_pay if deal.trade_term == TradeTerm.ship_first else DealStatus.completed
    do_no = _latest_paper(session, no, DocType.DO)
    session.add(AuditLog(at=now_ts(), log_type=AuditType.DELIVERED, product_id=None, qty_change=0,
                         doc_no=do_no or no, reason="ยืนยันส่งของสำเร็จ", actor=user.full_name))
    session.add(deal)
    session.commit()
    return ser_deal(session, deal, full=True)


# ---------- ยกเลิกเอกสาร (Void) + คืนสต็อก ----------
@router.post("/{no}/void")
def void_deal(no: str, body: VoidRequest, session: Session = Depends(get_session), user: User = Depends(sales_only)) -> dict:
    deal = session.get(BizDoc, no)
    if not deal:
        raise HTTPException(404, f"ไม่พบเอกสาร {no}")
    if not body.reason or not body.reason.strip():
        raise HTTPException(422, "กรุณาระบุสาเหตุการยกเลิก")
    if deal.status == DealStatus.void:
        raise HTTPException(409, "เอกสารนี้ถูกยกเลิกแล้ว")
    # ถ้าตัดสต็อกไปแล้ว → บวกคืนคลัง + ลง Log VOID_RETURN
    if deal.is_stock_deducted:
        for ln in _lines(session, no):
            p = session.get(Product, ln.product_id)
            if p:
                p.onhand += ln.qty
                p.available = p.onhand - p.reserved
                session.add(p)
                session.add(AuditLog(at=now_ts(), log_type=AuditType.VOID_RETURN, product_id=ln.product_id,
                                     qty_change=ln.qty, doc_no=no, reason=body.reason.strip(), actor=user.full_name))
    deal.status = DealStatus.void
    deal.void_reason = body.reason.strip()
    session.add(deal)
    session.commit()
    return ser_deal(session, deal, full=True)
