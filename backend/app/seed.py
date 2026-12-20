"""ใส่ข้อมูลตัวอย่าง (ชุดเดียวกับ Mockup/src/data/seed.ts) ลงฐานข้อมูล
ทำงานแบบ idempotent: ถ้ามีข้อมูลบริษัทอยู่แล้วจะไม่เพิ่มซ้ำ
"""
from sqlmodel import Session, select

from . import models as m


def seed(session: Session) -> None:
    if session.exec(select(m.Company)).first():
        return  # มีข้อมูลแล้ว ไม่ seed ซ้ำ

    # ---------- บริษัท ----------
    session.add(m.Company(
        name="โรงงานทรัพย์มั่งคั่ง", branch="สำนักงานใหญ่",
        address="88/8 หมู่ 8 ตำบลตัวอย่าง อำเภอเมืองสมมติ จังหวัดสมุทรปราการ 10280 (ที่อยู่สมมติ)",
        tax_id="0-0000-00000-00-0", tel="02-000-0000",
    ))

    # ---------- ผู้ใช้/สมาชิก ----------
    users = [
        ("khun.se", "se@sm-factory.example", "คุณเส", "เจ้าของกิจการ", m.Role.owner, True, "วันนี้ 09:12"),
        ("somying", "somying@sm-factory.example", "สมหญิง ใจดี", "ฝ่ายขาย", m.Role.sales, True, "วันนี้ 08:40"),
        ("somchai", "somchai@sm-factory.example", "สมชาย รักงาน", "ฝ่ายคลังสินค้า", m.Role.wh, True, "เมื่อวาน 17:05"),
        ("somsak", "somsak@sm-factory.example", "สมศักดิ์ ส่งไว", "ฝ่ายจัดส่ง", m.Role.driver, True, "19 พ.ย. 2569 16:40"),
        ("arun.p", "arun@sm-factory.example", "อรุณ หยุดพัก", "ฝ่ายจัดส่ง", m.Role.driver, False, "2 พ.ย. 2569 10:15"),
    ]
    for u, email, name, title, role, active, last in users:
        session.add(m.User(username=u, email=email, full_name=name, title=title, role=role, active=active, last_login=last))

    # ---------- ลูกค้า + ที่อยู่จัดส่ง ----------
    customers = [
        dict(id="C-001", name="บริษัท ตัวอย่างการพิมพ์ จำกัด", ctype=m.CustomerType.corporate, branch="สำนักงานใหญ่",
             tax_id="0-0000-00000-01-1", address="99/9 ถนนตัวอย่าง แขวงสมมติ เขตทดสอบ กรุงเทพฯ 10110", email="account@tuayang-print.example",
             ships=[("โกดัง 2", "99/9 ถนนตัวอย่าง แขวงสมมติ เขตทดสอบ กรุงเทพฯ 10110", "คุณวิไล", "02-000-1001"),
                    ("สำนักงานใหญ่", "12 อาคารตัวอย่าง ชั้น 3 ถนนสมมติ เขตทดสอบ กรุงเทพฯ 10110", "คุณอนันต์", "02-000-1002")]),
        dict(id="C-002", name="บริษัท สมมติเทรดดิ้ง จำกัด", ctype=m.CustomerType.corporate, branch="สาขาที่ 00001",
             tax_id="0-0000-00000-02-2", address="123 หมู่ 4 ตำบลสมมติ อำเภอเมือง จังหวัดนนทบุรี 11000", email="ap@sommut-trading.example",
             ships=[("สาขาที่ 00001", "123 หมู่ 4 ตำบลสมมติ อำเภอเมือง จังหวัดนนทบุรี 11000", "คุณประเสริฐ", "02-000-2002")]),
        dict(id="C-003", name="ร้านเครื่องเขียนตัวอย่าง (คุณมานี)", ctype=m.CustomerType.individual, branch="–",
             tax_id="3-0000-00000-03-3", address="45 ซอยตัวอย่าง 3 ถนนทดลอง เขตสมมติ กรุงเทพฯ 10200", email="manee.shop@example.com",
             ships=[("หน้าร้าน", "45 ซอยตัวอย่าง 3 ถนนทดลอง เขตสมมติ กรุงเทพฯ 10200", "คุณมานี", "08-0000-3003")]),
    ]
    for c in customers:
        session.add(m.Customer(**{k: v for k, v in c.items() if k != "ships"}))

    # ---------- ผู้ขาย ----------
    for vid, vname in [("V-001", "บริษัท เครื่องเขียนไทยตัวอย่าง จำกัด"),
                       ("V-002", "บริษัท กระดาษสมมติ จำกัด"),
                       ("V-003", "ห้างหุ้นส่วนจำกัด ทดสอบซัพพลาย")]:
        session.add(m.Vendor(id=vid, name=vname))

    # ---------- สินค้า ----------
    products = [
        ("P-001", "ปากกาลูกลื่นสีน้ำเงิน", "ปากกาและดินสอ", "12 ด้าม", 100, 0, 0, 0, 10, 0, 68.5, "ค้างส่ง 2 แพ็ค (SO-256911-0001)"),
        ("P-002", "ดินสอไม้ 2B", "ปากกาและดินสอ", "12 แท่ง", 60, 45, 5, 40, 15, 0, 38, None),
        ("P-003", "กระดาษถ่ายเอกสาร A4 80 แกรม", "กระดาษ", "5 รีม", 550, 30, 1, 29, 10, 1, 452.25, "จองส่งชดเชย 1 แพ็ค (CL-256911-0001)"),
        ("P-004", "สมุดปกอ่อน 60 แผ่น", "สมุด", "12 เล่ม", 180, 25, 0, 25, 10, 0, 118, None),
        ("P-005", "ยางลบดินสอ", "อุปกรณ์เครื่องเขียน", "20 ก้อน", 90, 8, 0, 8, 10, 0, 54, None),
        ("P-006", "แฟ้มสันกว้าง 3 นิ้ว", "แฟ้มและอุปกรณ์สำนักงาน", "6 เล่ม", 390, 12, 0, 12, 5, 0, 265, None),
    ]
    for pid, name, cat, per, price, oh, res, av, rop, dmg, cost, note in products:
        session.add(m.Product(id=pid, name=name, category=cat, per=per, price=price, onhand=oh, reserved=res,
                              available=av, reorder_point=rop, damaged=dmg, cost=cost, note=note))

    # ชั้นที่ 1: บันทึกตารางแม่ (บริษัท/ผู้ใช้/ลูกค้า/ผู้ขาย/สินค้า) ก่อน
    session.commit()

    # ---------- ที่อยู่จัดส่ง + ราคาพิเศษ (อ้างถึงลูกค้า/สินค้า) ----------
    for c in customers:
        for n, addr, contact, phone in c["ships"]:
            session.add(m.ShipAddress(customer_id=c["id"], name=n, address=addr, contact=contact, phone=phone))
    session.add(m.SpecialPrice(customer_id="C-002", product_id="P-003", price=530))

    # ---------- ออเดอร์ (อ้างถึงลูกค้า) ----------
    orders = [
        ("SO-256911-0001", "C-001", "3 พ.ย. 2569", None, 10, 8, 1070, m.PaymentTerm.split, 535, m.OrderStatus.partial, [("P-001", 10, 100)]),
        ("SO-256911-0002", "C-002", "18 พ.ย. 2569", None, 4, 0, 2354, m.PaymentTerm.full, 0, m.OrderStatus.pending, [("P-003", 4, 550)]),
        ("SO-256911-0003", "C-003", "5 พ.ย. 2569", None, 5, 5, 321, m.PaymentTerm.full, 321, m.OrderStatus.closed, [("P-002", 5, 60)]),
        ("SO-256911-0004", "C-001", "10 พ.ย. 2569", None, 2, 2, 1177, m.PaymentTerm.split, 1177, m.OrderStatus.comp, [("P-003", 2, 550)]),
        ("QT-256910-0015", "C-003", "26 ต.ค. 2569", "25 พ.ย. 2569", 3, 0, 577.8, m.PaymentTerm.full, 0, m.OrderStatus.quote, [("P-004", 3, 180)]),
        ("QT-256910-0012", "C-002", "15 ต.ค. 2569", "14 พ.ย. 2569", 3, 0, 1251.9, m.PaymentTerm.full, 0, m.OrderStatus.expired, [("P-006", 3, 390)]),
        ("SO-256911-0005", "C-003", "12 พ.ย. 2569", None, 2, 0, 385.2, m.PaymentTerm.full, 0, m.OrderStatus.cancel, [("P-004", 2, 180)]),
    ]
    for oid, cust, date, exp, qty, sent, total, term, paid, status, lines in orders:
        session.add(m.Order(id=oid, customer_id=cust, order_date=date, exp_date=exp, qty=qty, sent=sent,
                            total=total, term=term, paid=paid, status=status))
    # ชั้นที่ 2: บันทึกออเดอร์ + ที่อยู่จัดส่ง + ราคาพิเศษ
    session.commit()

    # ---------- บรรทัดสินค้าในออเดอร์ (อ้างถึงออเดอร์+สินค้า) ----------
    # ยอดส่ง/จองรายสินค้า (ตรงกับ dl ของหน้าบ้าน): order_id -> {product_id: (sent, reserved)}
    line_dl = {
        "SO-256911-0001": {"P-001": (8, 0)},
        "SO-256911-0002": {"P-003": (0, 0)},
        "SO-256911-0003": {"P-002": (5, 0)},
        "SO-256911-0004": {"P-003": (2, 1)},
        "SO-256911-0005": {"P-004": (0, 0)},
    }
    for oid, cust, date, exp, qty, sent, total, term, paid, status, lines in orders:
        for pid, q, price in lines:
            s, r = line_dl.get(oid, {}).get(pid, (0, 0))
            session.add(m.OrderLine(order_id=oid, product_id=pid, qty=q, price=price, sent=s, reserved=r))
    # ชั้นที่ 3: บันทึกบรรทัดสินค้า
    session.commit()

    # ---------- รายละเอียดออเดอร์ (งวด/รอบส่ง/เอกสาร/เคลม/ประวัติ) ----------
    _seed_details(session)

    # ---------- แจ้งเตือน ----------
    notifs = [
        ("owner,sales", "doc", "ใบเสนอราคา QT-256910-0015 จะหมดอายุ 25 พ.ย. 2569", "ร้านเครื่องเขียนตัวอย่าง (คุณมานี) · เช้านี้", "/orders/QT-256910-0015", False),
        ("owner,wh", "box", "สินค้าต่ำกว่าจุดสั่งซื้อ: P-005 ยางลบดินสอ เหลือ 8 แพ็ค", "จุดสั่งซื้อ 10 แพ็ค · 1 ชม.ที่แล้ว", "/products", False),
        ("owner,sales", "cash", "ยอดค้างเก็บงวดที่ 2: SO-256911-0001 จำนวน 535.00 บาท", "บริษัท ตัวอย่างการพิมพ์ จำกัด · เช้านี้", "/orders?tab=partial", False),
        ("owner,wh", "box", "สินค้าต่ำกว่าจุดสั่งซื้อ: P-001 ปากกาลูกลื่นสีน้ำเงิน", "ค้างส่ง 2 แพ็ค รอสินค้าเข้า · เมื่อวาน", "/products?low=1", True),
    ]
    for roles, icon, text, sub, link, read in notifs:
        session.add(m.Notification(roles=roles, icon=icon, text=text, sub=sub, link=link, read=read))

    # ---------- ยอดขายรายเดือน (กราฟแดชบอร์ด) ----------
    labels = ["ธ.ค. 68", "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย."]
    amounts = [38200, 35400, 41800, 39600, 44100, 47900, 32500, 36800, 42300, 40700, 44450, 48265]
    order_counts = [96, 88, 104, 99, 110, 121, 82, 93, 106, 101, 112, 121]
    for i, (lb, amt, oc) in enumerate(zip(labels, amounts, order_counts)):
        session.add(m.MonthlySales(seq=i, label=lb, amount=amt, orders=oc))

    session.commit()

    # ---------- ข้อมูลรายงาน (D-01…D-03) ----------
    seed_reports(session)


def seed_reports(session: Session) -> None:
    """ข้อมูลสำหรับหน้ารายงาน (ตรงกับ Mockup/src/data/reports.ts)
    แยกออกมาและ idempotent เพื่อให้ฐานข้อมูลที่ seed ข้อมูลหลักไปแล้ว
    ยังได้ข้อมูลรายงานเพิ่ม โดยไม่ต้องสร้างฐานใหม่
    """
    # D-01: ยอดขายรายเดือนแยกปี (0=ม.ค. … 11=ธ.ค.) — เพิ่มทีละปีแบบ idempotent
    sales_year = {
        2569: [35400, 41800, 39600, 44100, 47900, 32500, 36800, 42300, 40700, 44450, 48265, 0],
        2568: [31200, 36500, 37900, 39800, 41200, 33900, 34100, 38800, 39900, 41600, 42100, 38200],
        2567: [27800, 30100, 32400, 34900, 36200, 29700, 30500, 33100, 34800, 36900, 38400, 35600],
    }
    orders_year = {
        2569: [88, 104, 99, 110, 121, 82, 93, 106, 101, 112, 121, 0],
        2568: [79, 90, 95, 101, 106, 86, 88, 97, 99, 104, 108, 96],
        2567: [71, 78, 83, 90, 94, 80, 82, 88, 92, 97, 101, 93],
    }
    for yr in (2569, 2568, 2567):
        if not session.exec(select(m.SalesByMonth).where(m.SalesByMonth.year == yr)).first():
            for mo in range(12):
                session.add(m.SalesByMonth(year=yr, month=mo, amount=sales_year[yr][mo], orders=orders_year[yr][mo]))

    # D-03: ยอดยกมา + รายการเคลื่อนไหวสต็อก รายงวด
    if not session.exec(select(m.StockMovement)).first():
        opening = {
            "2569-11": {"P-001": 2, "P-002": 60, "P-003": 28, "P-004": 27, "P-005": 14, "P-006": 12},
            "2569-10": {"P-001": 6, "P-002": 52, "P-003": 20, "P-004": 30, "P-005": 18, "P-006": 9},
        }
        for period, rows in opening.items():
            for pid, qty in rows.items():
                session.add(m.StockOpening(period=period, product_id=pid, qty=qty))

        T = m.MoveType
        moves = {
            "2569-11": [
                ("2 พ.ย. 2569", "GR-256911-0001", "P-002", T.receive, 10),
                ("3 พ.ย. 2569", "GR-256911-0002", "P-003", T.receive, 12),
                ("5 พ.ย. 2569", "DN-256911-0003", "P-002", T.issue, -5),
                ("6 พ.ย. 2569", "DN-256911-0001", "P-001", T.issue, -8),
                ("8 พ.ย. 2569", "GR-256911-0003", "P-006", T.receive, 6),
                ("12 พ.ย. 2569", "DN-256911-0004", "P-003", T.issue, -2),
                ("12 พ.ย. 2569", "ADJ-256911-0001", "P-005", T.adjust, -6),
                ("18 พ.ย. 2569", "DN-256911-0005", "P-004", T.issue, -2),
                ("19 พ.ย. 2569", "CL-256911-0001", "P-003", T.damage, -1),
                ("20 พ.ย. 2569", "GR-256911-0004", "P-004", T.receive, 12),
            ],
            "2569-10": [
                ("3 ต.ค. 2569", "GR-256910-0001", "P-003", T.receive, 14),
                ("7 ต.ค. 2569", "DN-256910-0010", "P-001", T.issue, -4),
                ("11 ต.ค. 2569", "GR-256910-0002", "P-002", T.receive, 12),
                ("15 ต.ค. 2569", "DN-256910-0012", "P-002", T.issue, -4),
                ("22 ต.ค. 2569", "DN-256910-0015", "P-004", T.issue, -3),
                ("26 ต.ค. 2569", "ADJ-256910-0001", "P-005", T.adjust, 2),
                ("28 ต.ค. 2569", "GR-256910-0003", "P-006", T.receive, 5),
            ],
        }
        for period, rows in moves.items():
            for date, doc, pid, mt, qty in rows:
                session.add(m.StockMovement(period=period, date=date, doc=doc, product_id=pid, move_type=mt, qty=qty))

    session.commit()


def _seed_details(session: Session) -> None:
    # งวดการชำระ: order_id -> [(name, amount, state, info)]
    pays = {
        "SO-256911-0001": [("งวดที่ 1 (50%)", 535, m.PayState.paid, "รับแล้ว 4 พ.ย. 2569 · โอนเงิน · TX-256911-0001"),
                           ("งวดที่ 2 (50%)", 535, m.PayState.due, "เก็บพร้อมรอบส่งสุดท้าย · IV-256911-0002")],
        "SO-256911-0002": [("ชำระเต็มจำนวน (100%)", 2354, m.PayState.due, "ใบแจ้งหนี้ IV-256911-0007")],
        "SO-256911-0003": [("ชำระเต็มจำนวน (100%)", 321, m.PayState.paid, "รับแล้ว 7 พ.ย. 2569 · โอนเงิน · TX-256911-0003")],
        "SO-256911-0004": [("งวดที่ 1 (50%)", 588.5, m.PayState.paid, "รับแล้ว 12 พ.ย. 2569 · โอนเงิน · TX-256911-0004"),
                           ("งวดที่ 2 (50%)", 588.5, m.PayState.paid, "เก็บเงินสด 19 พ.ย. 2569 โดย สมศักดิ์ ส่งไว · TX-256911-0005 (รอนำส่ง)")],
        "SO-256911-0005": [("ชำระเต็มจำนวน (100%)", 385.2, m.PayState.void, "ยกเลิกก่อนชำระ")],
    }
    for oid, rows in pays.items():
        for seq, (name, amt, st, info) in enumerate(rows):
            session.add(m.Installment(order_id=oid, seq=seq, name=name, amount=amt, state=st, info=info))

    # รอบส่ง: order_id -> [(dn, label, date, qty, state)]
    rounds = {
        "SO-256911-0001": [("DN-256911-0001", "รอบที่ 1", "6 พ.ย. 2569", 8, m.RoundState.ok),
                           ("DN-256911-0002", "รอบที่ 2 (รอบสุดท้าย)", "รอสินค้าเข้า", 2, m.RoundState.wait)],
        "SO-256911-0003": [("DN-256911-0003", "รอบที่ 1", "8 พ.ย. 2569", 5, m.RoundState.ok)],
        "SO-256911-0004": [("DN-256911-0004", "รอบที่ 1", "19 พ.ย. 2569", 2, m.RoundState.ok),
                           ("DN-256911-0005", "ส่งชดเชย (CL-256911-0001)", "นัดส่ง 22 พ.ย. 2569", 1, m.RoundState.wait)],
    }
    for oid, rows in rounds.items():
        for dn, label, date, qty, st in rows:
            session.add(m.DeliveryRound(order_id=oid, dn=dn, label=label, date=date, qty=qty, state=st))

    # เอกสาร: order_id -> [(no, doc_type, date, amount, before_vat, vat, is_tax, mail_status)]
    docs = {
        "SO-256911-0001": [
            ("QT-256911-0001", "ใบเสนอราคา", "1 พ.ย. 2569", 1070, None, None, False, None),
            ("IV-256911-0001", "ใบแจ้งหนี้ (งวดที่ 1)", "3 พ.ย. 2569", 535, None, None, False, None),
            ("TX-256911-0001", "ใบเสร็จรับเงิน/ใบกำกับภาษี", "4 พ.ย. 2569", 535, 500, 35, True, "ส่งแล้ว 5 พ.ย. · EMS EF123456789TH"),
            ("DN-256911-0001", "ใบส่งสินค้า รอบที่ 1", "6 พ.ย. 2569", None, None, None, False, None),
            ("TX-256911-0002", "ใบกำกับภาษี (ส่งมอบรอบที่ 1)", "6 พ.ย. 2569", 321, 300, 21, True, "ส่งแล้ว 7 พ.ย. · EMS EF123456792TH"),
            ("IV-256911-0002", "ใบแจ้งหนี้ (งวดที่ 2)", "6 พ.ย. 2569", 535, None, None, False, None),
        ],
        "SO-256911-0002": [
            ("QT-256911-0005", "ใบเสนอราคา", "16 พ.ย. 2569", 2354, None, None, False, None),
            ("IV-256911-0007", "ใบแจ้งหนี้", "18 พ.ย. 2569", 2354, None, None, False, None),
        ],
        "SO-256911-0003": [
            ("QT-256911-0002", "ใบเสนอราคา", "5 พ.ย. 2569", 321, None, None, False, None),
            ("IV-256911-0003", "ใบแจ้งหนี้", "6 พ.ย. 2569", 321, None, None, False, None),
            ("TX-256911-0003", "ใบเสร็จรับเงิน/ใบกำกับภาษี", "7 พ.ย. 2569", 321, 300, 21, True, "ส่งแล้ว 9 พ.ย. · EMS EF123456801TH"),
            ("DN-256911-0003", "ใบส่งสินค้า รอบที่ 1", "8 พ.ย. 2569", None, None, None, False, None),
        ],
        "SO-256911-0004": [
            ("QT-256911-0003", "ใบเสนอราคา", "9 พ.ย. 2569", 1177, None, None, False, None),
            ("IV-256911-0004", "ใบแจ้งหนี้ (งวดที่ 1)", "10 พ.ย. 2569", 588.5, None, None, False, None),
            ("TX-256911-0004", "ใบเสร็จรับเงิน/ใบกำกับภาษี", "12 พ.ย. 2569", 588.5, 550, 38.5, True, "ส่งแล้ว 13 พ.ย. · EMS EF123456815TH"),
            ("IV-256911-0005", "ใบแจ้งหนี้ (งวดที่ 2)", "12 พ.ย. 2569", 588.5, None, None, False, None),
            ("DN-256911-0004", "ใบส่งสินค้า รอบที่ 1", "19 พ.ย. 2569", None, None, None, False, None),
            ("TX-256911-0005", "ใบเสร็จรับเงิน/ใบกำกับภาษี", "19 พ.ย. 2569", 588.5, 550, 38.5, True, "รอส่ง · ครบกำหนด 23 พ.ย. 2569"),
        ],
        "SO-256911-0005": [
            ("QT-256911-0004", "ใบเสนอราคา", "11 พ.ย. 2569", 385.2, None, None, False, None),
            ("IV-256911-0006", "ใบแจ้งหนี้ (ยกเลิกแล้ว)", "12 พ.ย. 2569", 385.2, None, None, False, None),
        ],
    }
    for oid, rows in docs.items():
        for no, dt, date, amt, bv, vat, tax, mail in rows:
            session.add(m.Document(order_id=oid, no=no, doc_type=dt, date=date, amount=amt,
                                   before_vat=bv, vat=vat, is_tax=tax, mail_status=mail))

    # เคลม
    session.add(m.Claim(order_id="SO-256911-0004", no="CL-256911-0001", product_id="P-003", qty=1,
                        reported_by="หน้างาน · สมศักดิ์ ส่งไว", date="19 พ.ย. 2569", state="รอส่ง"))

    # ปรับฟิลด์เพิ่มเติมของออเดอร์ (note/claim_until/cancel_note)
    extra = {
        "SO-256911-0001": dict(note="รอสินค้าเข้า 2 แพ็ค — เมื่อรับสินค้า (C-03) ระบบจะเข้าคิวจัดสรร (C-05) ให้อัตโนมัติ", claim_until="13 พ.ย. 2569", claim_open=False),
        "SO-256911-0002": dict(note="ระบบจะจองสินค้าและปลดล็อกการจัดส่งเมื่อรับชำระครบ"),
        "SO-256911-0003": dict(claim_until="15 พ.ย. 2569", claim_open=False),
        "SO-256911-0004": dict(claim_until="26 พ.ย. 2569", claim_open=True),
        "SO-256911-0005": dict(cancel_note="ลูกค้ายกเลิกก่อนชำระ (กรณี E1) · ยกเลิกเมื่อ 14 พ.ย. 2569 โดย สมหญิง ใจดี · อนุมัติโดย คุณเส"),
    }
    for oid, fields in extra.items():
        o = session.get(m.Order, oid)
        for k, v in fields.items():
            setattr(o, k, v)
        session.add(o)

    # ประวัติ: order_id -> [(at, user, action)]
    hist = {
        "SO-256911-0001": [("1 พ.ย. 2569 09:12", "สมหญิง ใจดี", "สร้างใบเสนอราคา QT-256911-0001"),
                           ("3 พ.ย. 2569 10:30", "สมหญิง ใจดี", "ลูกค้ายืนยัน · ออกใบแจ้งหนี้ IV-256911-0001 (งวดที่ 1)"),
                           ("4 พ.ย. 2569 14:05", "สมหญิง ใจดี", "ยืนยันรับเงินงวดที่ 1 (โอนเงิน 535.00) · ออก TX-256911-0001"),
                           ("5 พ.ย. 2569 11:20", "สมหญิง ใจดี", "บันทึกส่งต้นฉบับ TX-256911-0001 เลขพัสดุ EF123456789TH"),
                           ("6 พ.ย. 2569 08:40", "สมชาย รักงาน", "ยืนยันสินค้าออกจากคลัง DN-256911-0001 · 8 แพ็ค · ตั้งยอดค้างส่ง 2 แพ็ค"),
                           ("6 พ.ย. 2569 13:15", "สมศักดิ์ ส่งไว", "ยืนยันส่งมอบรอบที่ 1 · ระบบออก TX-256911-0002 และ IV-256911-0002")],
        "SO-256911-0002": [("16 พ.ย. 2569 10:02", "สมหญิง ใจดี", "สร้างใบเสนอราคา QT-256911-0005"),
                           ("18 พ.ย. 2569 09:45", "สมหญิง ใจดี", "ลูกค้ายืนยัน · ออกใบแจ้งหนี้ IV-256911-0007")],
        "SO-256911-0003": [("8 พ.ย. 2569 15:10", "สมศักดิ์ ส่งไว", "ยืนยันส่งมอบ · ปิดงาน")],
        "SO-256911-0004": [("19 พ.ย. 2569 16:40", "สมศักดิ์ ส่งไว", "ยืนยันส่งมอบ 2 แพ็ค · บันทึกเคลมชำรุด 1 แพ็ค (CL-256911-0001) · เก็บเงินสด 588.50"),
                           ("20 พ.ย. 2569 09:10", "สมชาย รักงาน", "จัดสรร P-003 1 แพ็คให้งานส่งชดเชย")],
        "SO-256911-0005": [("14 พ.ย. 2569 11:00", "สมหญิง ใจดี", "ขอยกเลิกใบแจ้งหนี้ IV-256911-0006 (ลูกค้ายกเลิก)"),
                           ("14 พ.ย. 2569 13:30", "คุณเส", "อนุมัติการยกเลิก")],
    }
    for oid, rows in hist.items():
        for at, user, action in rows:
            session.add(m.OrderHistory(order_id=oid, at=at, user=user, action=action))


def seed_biz(session: Session) -> None:
    """ข้อมูลตัวอย่างระบบเอกสารธุรกิจใหม่ (QT/INV/RE/DO) — idempotent"""
    if session.exec(select(m.BizDoc)).first():
        return

    def r2(x: float) -> float:
        return round(x + 1e-9, 2)

    PER = "256912"
    TS = "1 ธ.ค. 2569 09:30"

    def make(no, cust, status, term, line_items, date, stock_deduct, papers):
        sub = 0.0
        c = session.get(m.Customer, cust)
        rate = getattr(c, "vat_out", 7.0) or 0.0
        for pid, qty in line_items:
            p = session.get(m.Product, pid)
            amt = r2(p.price * qty)
            sub += amt
            session.add(m.BizDocLine(deal_no=no, product_id=pid, qty=qty, unit_price=p.price, discount=0, amount=amt))
            if stock_deduct:
                p.onhand -= qty
                p.available = p.onhand - p.reserved
                session.add(p)
                session.add(m.AuditLog(at=TS, log_type=m.AuditType.STOCK_OUT, product_id=pid,
                                       qty_change=-qty, doc_no=no, reason="ตัดสต็อกตอนออกใบแจ้งหนี้", actor="ฝ่ายขาย"))
        vat = r2(sub * rate / 100)
        grand = r2(sub + vat)
        session.add(m.BizDoc(no=no, customer_id=cust, trade_term=term, status=status, created_date=date,
                             vat_rate=rate, subtotal=r2(sub), vat=vat, grand_total=grand,
                             is_stock_deducted=stock_deduct, created_by="ฝ่ายขาย"))
        for pno, ptype, pdate, psrc in papers:
            session.add(m.BizPaper(deal_no=no, no=pno, doc_type=ptype, date=pdate, source_no=psrc,
                                   amount=grand, created_by="ฝ่ายขาย"))

    # ตัวอย่าง 3 สถานะ
    make(f"QT-{PER}-0001", "C-001", m.DealStatus.quote_pending, None, [("P-002", 3)], "1 ธ.ค. 2569", False,
         [(f"QT-{PER}-0001", m.DocType.QT, "1 ธ.ค. 2569", None)])
    make(f"INV-{PER}-0001", "C-002", m.DealStatus.inv_await_pay, m.TradeTerm.pay_first, [("P-003", 2)], "2 ธ.ค. 2569", True,
         [(f"INV-{PER}-0001", m.DocType.INV, "2 ธ.ค. 2569", None)])
    make(f"INV-{PER}-0002", "C-003", m.DealStatus.inv_await_ship, m.TradeTerm.ship_first, [("P-004", 2)], "3 ธ.ค. 2569", True,
         [(f"INV-{PER}-0002", m.DocType.INV, "3 ธ.ค. 2569", None)])
    # งานรอฝ่ายจัดส่งยืนยัน (out_for_delivery) — pay_first: ออก INV+RE+DO แล้ว รอส่งถึงมือ → ปิดงาน
    make(f"INV-{PER}-0003", "C-001", m.DealStatus.out_for_delivery, m.TradeTerm.pay_first, [("P-006", 2)], "3 ธ.ค. 2569", True,
         [(f"INV-{PER}-0003", m.DocType.INV, "3 ธ.ค. 2569", None),
          (f"RE-{PER}-0001", m.DocType.RE, "3 ธ.ค. 2569", f"INV-{PER}-0003"),
          (f"DO-{PER}-0001", m.DocType.DO, "3 ธ.ค. 2569", f"RE-{PER}-0001")])
    # งานรอฝ่ายจัดส่งยืนยัน (out_for_delivery) — ship_first: ออก INV+DO แล้ว รอส่งถึง → ให้ฝ่ายขายออกใบเสร็จต่อ
    make(f"INV-{PER}-0004", "C-002", m.DealStatus.out_for_delivery, m.TradeTerm.ship_first, [("P-002", 2)], "4 ธ.ค. 2569", True,
         [(f"INV-{PER}-0004", m.DocType.INV, "4 ธ.ค. 2569", None),
          (f"DO-{PER}-0002", m.DocType.DO, "4 ธ.ค. 2569", f"INV-{PER}-0004")])
    session.commit()
