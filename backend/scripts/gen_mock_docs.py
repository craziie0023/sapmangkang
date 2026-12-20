"""สร้างข้อมูลจำลองเอกสารธุรกิจ (ดีล QT/INV/RE/DO) จำนวนมาก สำหรับทดสอบระบบ

รัน (ในคอนเทนเนอร์ backend):
    docker compose exec -T backend python - 10000 < backend/scripts/gen_mock_docs.py

- เลขที่เอกสารของ mock มีเครื่องหมาย "-M" (เช่น INV-256905-M00042) เพื่อแยกจากข้อมูลจริง
- รันซ้ำได้ (idempotent): ลบ mock เดิม (เลขที่มี "-M") ก่อนสร้างใหม่
- ไม่แตะยอดสต็อกสินค้าจริง (กัน onhand ติดลบ) — เป็นข้อมูลเอกสารล้วน ๆ
"""
import random
import sys

from sqlalchemy import text
from sqlmodel import Session, select

from app import models as m
from app.database import engine

N = int(sys.argv[1]) if len(sys.argv) > 1 else 10000
BATCH = 2000
TH_MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
random.seed(2569)


def r2(x: float) -> float:
    return round(x + 1e-9, 2)


DS, TT, DT = m.DealStatus, m.TradeTerm, m.DocType
# น้ำหนักสถานะ (completed เยอะสุด ให้เหมือนข้อมูลจริง)
STATUS_POOL = (
    [DS.completed] * 45 + [DS.quote_pending] * 12 + [DS.inv_await_pay] * 8 +
    [DS.inv_await_ship] * 6 + [DS.paid_await_ship] * 6 + [DS.out_for_delivery] * 7 +
    [DS.shipped_await_pay] * 8 + [DS.void] * 8
)

with Session(engine) as s:
    customers = [c.id for c in s.exec(select(m.Customer)).all()]
    products = s.exec(select(m.Product)).all()
    if not customers or not products:
        print("ไม่มีลูกค้า/สินค้าให้สุ่ม — ยกเลิก")
        sys.exit(1)

    # ลบ mock เดิม (ลูก→แม่ ตามลำดับ FK)
    with engine.begin() as conn:
        for sql in (
            "DELETE FROM bizpaper   WHERE no      LIKE '%-M%'",
            "DELETE FROM bizdocline WHERE deal_no LIKE '%-M%'",
            "DELETE FROM bizdoc     WHERE no      LIKE '%-M%'",
        ):
            conn.execute(text(sql))
    print(f"เริ่มสร้าง mock {N} ชุด (ลูกค้า {len(customers)} · สินค้า {len(products)}) …")

    deals, lines, papers = [], [], []

    def flush(tag_i):
        s.add_all(deals)
        s.add_all(lines)
        s.add_all(papers)
        s.commit()
        print(f"  … {tag_i} ชุด")
        deals.clear()
        lines.clear()
        papers.clear()

    for i in range(1, N + 1):
        yr = random.choice([2567, 2568, 2569])
        mo = random.randint(1, 12)
        day = random.randint(1, 28)
        date = f"{day} {TH_MON[mo - 1]} {yr}"
        period = f"{yr}{mo:02d}"
        tag = f"M{i:05d}"
        status = random.choice(STATUS_POOL)
        cust = random.choice(customers)
        term = None if status == DS.quote_pending else random.choice([TT.pay_first, TT.ship_first])

        # บรรทัดสินค้า 1–3 รายการ
        chosen = random.sample(products, random.randint(1, min(3, len(products))))
        sub = 0.0
        for p in chosen:
            qty = random.randint(1, 20)
            amt = r2(p.price * qty)
            sub += amt
            lines.append(m.BizDocLine(deal_no="", product_id=p.id, qty=qty, unit_price=p.price, discount=0, amount=amt))
        sub = r2(sub)
        vat = r2(sub * 7 / 100)
        grand = r2(sub + vat)

        is_quote = status == DS.quote_pending
        inv_no, qt_no = f"INV-{period}-{tag}", f"QT-{period}-{tag}"
        re_no, do_no = f"RE-{period}-{tag}", f"DO-{period}-{tag}"
        deal_no = qt_no if is_quote else inv_no

        # ผูก deal_no ให้บรรทัดที่เพิ่งเพิ่มของดีลนี้
        for ln in lines:
            if ln.deal_no == "":
                ln.deal_no = deal_no

        deals.append(m.BizDoc(
            no=deal_no, customer_id=cust, trade_term=term, status=status, created_date=date,
            vat_rate=7.0, subtotal=sub, vat=vat, grand_total=grand,
            is_stock_deducted=status not in (DS.quote_pending, DS.void),
            void_reason="ยกเลิกโดยลูกค้า (mock)" if status == DS.void else None,
            created_by="สมหญิง ใจดี",
        ))

        def add_paper(no, dt, src):
            papers.append(m.BizPaper(deal_no=deal_no, no=no, doc_type=dt, date=date, source_no=src, amount=grand, created_by="สมหญิง ใจดี"))

        if is_quote:
            add_paper(qt_no, DT.QT, None)
        else:
            add_paper(inv_no, DT.INV, None)
            if status == DS.paid_await_ship:                       # pay_first: มี RE แล้ว
                add_paper(re_no, DT.RE, inv_no)
            elif status == DS.out_for_delivery:
                if term == TT.pay_first:
                    add_paper(re_no, DT.RE, inv_no)
                    add_paper(do_no, DT.DO, re_no)
                else:
                    add_paper(do_no, DT.DO, inv_no)
            elif status == DS.shipped_await_pay:                  # ship_first: มี DO แล้ว
                add_paper(do_no, DT.DO, inv_no)
            elif status == DS.completed:
                if term == TT.pay_first:
                    add_paper(re_no, DT.RE, inv_no)
                    add_paper(do_no, DT.DO, re_no)
                else:
                    add_paper(do_no, DT.DO, inv_no)
                    add_paper(re_no, DT.RE, do_no)
            # inv_await_pay / inv_await_ship / void: มีเฉพาะ INV

        if i % BATCH == 0:
            flush(i)

    if deals or lines or papers:
        flush(N)

    total = len(s.exec(select(m.BizDoc)).all())
    mock = len(s.exec(select(m.BizDoc).where(m.BizDoc.no.like("%-M%"))).all())
    print(f"เสร็จ · mock = {mock} ชุด · ดีลทั้งหมดในระบบ = {total}")
