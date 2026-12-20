# หลังบ้าน (Backend) — ระบบบริหารคลังและงานขาย โรงงานทรัพย์มั่งคั่ง

API เขียนด้วย **FastAPI + SQLModel** ต่อฐานข้อมูล **PostgreSQL** (รูปแบบโค้ดตามตัวอย่าง SQLModel)
ตารางและข้อมูลตัวอย่างออกแบบให้ **สอดคล้องกับหน้าบ้าน** ในโฟลเดอร์ `../Mockup` (ไฟล์ `src/types.ts` และ `src/data/seed.ts`)

## เทคโนโลยี
| ส่วน | ใช้ |
|---|---|
| ภาษา | Python |
| เว็บเฟรมเวิร์ก | FastAPI |
| ORM / โมเดล | SQLModel (ครอบ SQLAlchemy + Pydantic) |
| ฐานข้อมูล | PostgreSQL (ไดรเวอร์ psycopg 3) |
| เอกสาร API | Swagger UI อัตโนมัติที่ `/docs` |

## สิ่งที่ต้องมีก่อนรัน
1. **Python 3.11–3.13** (แนะนำ) — *หมายเหตุ: เครื่องนี้มี Python 3.15 beta ซึ่งไลบรารีบางตัวยังไม่มี wheel สำเร็จรูป อาจติดตั้งไม่ผ่าน ควรใช้รุ่น LTS*
2. **PostgreSQL 14+** ติดตั้งและรันอยู่

## ขั้นตอนติดตั้งและรัน

```bash
# 1) สร้างฐานข้อมูลใน PostgreSQL (ครั้งแรกครั้งเดียว)
#    เข้า psql แล้วรัน:  CREATE DATABASE sapmangkang;

# 2) เข้าโฟลเดอร์ backend แล้วสร้าง virtual environment
cd backend
python -m venv .venv
.venv\Scripts\activate           # Windows
# source .venv/bin/activate      # macOS/Linux

# 3) ติดตั้งไลบรารี
pip install -r requirements.txt

# 4) ตั้งค่าการเชื่อมต่อฐานข้อมูล
copy .env.example .env           # Windows   (macOS/Linux: cp .env.example .env)
#   แก้ DATABASE_URL ใน .env ให้ตรงกับ user/password/ชื่อ db ของคุณ

# 5) รันเซิร์ฟเวอร์ (สร้างตาราง + ใส่ข้อมูลตัวอย่างอัตโนมัติตอนสตาร์ท)
uvicorn app.main:app --reload
```

เปิดเอกสาร API ที่ **http://localhost:8000/docs** (ทดลองยิง API ได้จากหน้านี้เลย)

> ตารางถูกสร้างด้วย `SQLModel.metadata.create_all(engine)` และ seed ข้อมูลตัวอย่างให้อัตโนมัติ
> (seed ทำงานเฉพาะตอนฐานข้อมูลยังว่าง จะไม่เพิ่มซ้ำ)

### ใช้ SQLite ชั่วคราว (กรณียังไม่มี PostgreSQL)
ตั้งค่าใน `.env`:  `DATABASE_URL=sqlite:///./dev.db` โค้ดชุดเดียวกันรันได้ทันที (เหมาะกับทดสอบ)

## โครงสร้างไฟล์
```
backend/
├── requirements.txt
├── requirements-dev.txt   ← ไลบรารีทดสอบ (pytest, httpx)
├── .env.example           ← ตัวอย่างค่าเชื่อมต่อ/ความปลอดภัย (คัดลอกเป็น .env)
├── tests/                 ← ชุดทดสอบ pytest (auth/RBAC + กติกาสต็อก)
└── app/
    ├── database.py        ← engine, create_db_and_tables(), get_session()
    ├── models.py          ← ตารางทั้งหมด (SQLModel) ตรงกับ types.ts
    ├── schemas.py         ← รูปแบบข้อมูลรับเข้า (create/update/login/payment)
    ├── security.py        ← แฮชรหัสผ่าน (PBKDF2) + โทเคน (HMAC) + ตรวจสิทธิ์ตามบทบาท
    ├── seed.py            ← ข้อมูลตัวอย่างชุดเดียวกับ Mockup
    ├── main.py            ← แอป FastAPI + CORS + รวม router
    └── routers/
        ├── auth.py        ← POST /api/auth/login (คืนโทเคน) · GET /api/auth/me
        ├── dashboard.py   ← GET  /api/dashboard (A-05)
        ├── products.py    ← สินค้าและสต็อก (C-01)
        ├── biz.py         ← เอกสารธุรกิจ QT→INV→RE→DO + ยกเลิก (SD-01/02)
        ├── stock.py       ← งานคลัง: รับเข้า/ปรับปรุง/เคลม + Audit (SD-03)
        ├── reports.py     ← รายงาน D-01..D-05 + เปรียบเทียบ 3 ปี (SD-04)
        ├── orders.py      ← ออเดอร์/เอกสาร + รับเงิน (ของเดิม)
        └── users.py       ← สมาชิก (E-04)
```

## ตารางฐานข้อมูล (ให้ตรงกับ `Mockup/src/types.ts`)
| ตาราง | ตรงกับชนิดในหน้าบ้าน | หมายเหตุ |
|---|---|---|
| `company` | COMPANY | ข้อมูลกิจการ (ตั้งค่า) |
| `user` | ROLES/ACCOUNTS (E-04) | ผู้ใช้/สมาชิก + ตำแหน่ง |
| `customer` + `shipaddress` | Customer / ShipAddress | ลูกค้า + ที่อยู่จัดส่งหลายแห่ง |
| `vendor` | Vendor | ผู้ขาย |
| `product` | Product | สินค้าและสต็อก (คงเหลือ/จอง/พร้อมขาย/ชำรุด/ต้นทุน) |
| `specialprice` | SPECIAL | ราคาพิเศษรายลูกค้า–สินค้า |
| `order` + `orderline` | Order / OrderLine | ออเดอร์ + บรรทัดสินค้า |
| `installment` | Installment | งวดการชำระ (100% / 50-50) |
| `deliveryround` | Round | รอบส่งสินค้า |
| `document` | DocRef | เอกสาร (QT/IV/TX/RC/DN/CN) |
| `claim` | Claim | เคลมสินค้า |
| `orderhistory` | HistoryRow | ประวัติการทำรายการ |
| `notification` | Notification | แจ้งเตือน |
| `monthlysales` | SALES12 | ยอดขายรายเดือนสำหรับกราฟ |

## รายการ API หลัก
| Method | Path | ใช้กับหน้า |
|---|---|---|
| POST | `/api/auth/login` | A-01 เข้าสู่ระบบ |
| GET | `/api/dashboard` | A-05 แดชบอร์ด (การ์ดตัวเลข + กราฟ) |
| GET | `/api/products` (`?q=&category=&status=&low=`) | C-01 |
| GET/POST/PATCH | `/api/products` , `/api/products/{id}` | C-01 เพิ่ม/แก้ไขสินค้า |
| GET | `/api/orders` (`?status=&customer=`) | B-02 |
| GET | `/api/orders/{id}` | B-05 (รวมงวด/รอบส่ง/เอกสาร/เคลม/ประวัติ) |
| POST | `/api/orders/{id}/payments` | B-06/B-08 รับเงิน → ออกใบกำกับภาษี |
| GET/POST | `/api/users` | E-04 |

## บัญชีทดลอง (รหัสผ่าน `demo1234`)
`khun.se` เจ้าของ · `somying` ฝ่ายขาย · `somchai` ฝ่ายคลัง · `somsak` ฝ่ายจัดส่ง (ถูกระงับไว้เป็นตัวอย่าง)

## เชื่อมกับหน้าบ้าน
หน้าบ้าน (`../Mockup`) ปัจจุบันยังเรียกข้อมูลจาก Mock API ในเบราว์เซอร์ (`src/api/mockApi.ts`)
เมื่อจะต่อจริง ให้แก้ฟังก์ชันใน `mockApi.ts` เป็น `fetch('http://localhost:8000/api/...')` ตามตารางด้านบน
โดยไม่ต้องแก้หน้าจอ (CORS เปิดให้ `http://localhost:5173` แล้ว)

## กติกาที่บังคับที่หลังบ้าน (ห้ามเชื่อค่าจากหน้าบ้าน)
- ออกเลขที่เอกสารด้วยลำดับในฐานข้อมูล ภายใน transaction เดียวกับการบันทึก (ใน `orders.py` ทำตัวอย่างไว้ที่ `next_doc_no`)
- คำนวณ VAT 7% และยอดงวดที่หลังบ้าน (ดู `confirm_payment`)
- จอง/ตัด/คืนสต็อก และปลดล็อกการจัดส่งเมื่อรับงวดแรกครบ
- ตรวจสิทธิ์ตามตำแหน่ง (role) และบันทึกประวัติทุกการกระทำ (`orderhistory`)

## สถานะการทดสอบ
ทดสอบรันจริงผ่านแล้วบน **Python 3.13 + PostgreSQL 17** — สร้างตาราง + seed สำเร็จ และทุก endpoint ทำงาน
(เข้าสู่ระบบ, สินค้า, ออเดอร์+รายละเอียด, แดชบอร์ด, สมาชิก และ "รับเงิน → ออกใบกำกับภาษี" คำนวณ VAT + ปลดล็อกจัดส่ง + จองสต็อก)

> หมายเหตุ: ให้ใช้ **Python 3.11–3.13** · เวอร์ชัน 3.15 beta ยังรันไลบรารี native (SQLAlchemy/psycopg) ไม่ได้
> โฟลเดอร์นี้ไม่รวม `.venv` และ `.env` (สร้างเองตามขั้นตอน "วิธีติดตั้งและรัน")
