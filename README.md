# Mangkang Flow — ระบบบริหารคลังสินค้าและงานขาย (หจก. เจริญทรัพย์ มั่งคั่ง)

เว็บแอปจัดการเอกสารขาย–คลังสินค้าสำหรับโรงงานเครื่องเขียน ประกอบด้วยหน้าบ้าน **React + TypeScript (Vite)**
และหลังบ้าน **FastAPI + SQLModel + PostgreSQL** ออกแบบตาม Workflow ในเอกสาร Sequence Diagram (SD-01 ถึง SD-04)

## ความสามารถหลัก (ตามวัตถุประสงค์ของระบบ)
1. **สายงานเอกสารธุรกิจ** — ใบเสนอราคา (QT) → ใบแจ้งหนี้ (INV) → ใบเสร็จรับเงิน (RE) → ใบส่งของ (DO)
   รองรับเงื่อนไขการค้า *รับเงินก่อนส่ง* และ *ส่งก่อนรับเงิน* · ออก INV = ตัดสต็อกทันทีและล็อก VAT · กันสต็อกติดลบ
2. **ยกเลิกเอกสาร (Void)** — ต้องระบุสาเหตุ และคืนสต็อกให้อัตโนมัติถ้าตัดไปแล้ว
3. **งานคลังสินค้า** — รับเข้า / ปรับปรุงยอด (เพิ่ม–ลด–ตั้งใหม่) / บันทึกเคลม (คืนขาย–ของเสีย) + บันทึก Audit Log ทุกครั้ง
4. **แดชบอร์ดผู้บริหาร + รายงาน** — KPI, เปรียบเทียบยอดขายย้อนหลัง 3 ปี, โหมดดูอย่างเดียว, รายงาน 6 หมวด + ส่งออก Excel (.csv)

## โครงสร้างโปรเจกต์
```
Mockup UI/
├── frontend/     หน้าบ้าน React + TypeScript (Vite)  — แอปจริงที่ใช้งาน
├── backend/      หลังบ้าน FastAPI + SQLModel + PostgreSQL
│   ├── app/          โค้ดแอป (models/schemas/security/routers/seed)
│   └── tests/        ชุดทดสอบ pytest
└── Mockup/       ต้นแบบ (prototype) ไว้อ้างอิงรูปแบบหน้าจอ
```

## เทคโนโลยี
| ส่วน | ใช้ |
|---|---|
| หน้าบ้าน | React 19, TypeScript, Vite, React Router (HashRouter) |
| หลังบ้าน | FastAPI, SQLModel (SQLAlchemy + Pydantic), PostgreSQL (psycopg 3) |
| ยืนยันตัวตน | รหัสผ่านแฮช **PBKDF2-SHA256** + โทเคนลงลายเซ็น **HMAC-SHA256** (ไลบรารีมาตรฐานล้วน) |
| ทดสอบ | pytest + FastAPI TestClient |

---

## วิธีติดตั้งและรัน

### 1) หลังบ้าน (backend)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # Windows   (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt

copy .env.example .env            # Windows   (macOS/Linux: cp .env.example .env)
#  แก้ DATABASE_URL และตั้ง SECRET_KEY เป็นค่าสุ่มของคุณเอง

uvicorn app.main:app --reload     # สร้างตาราง + ใส่ข้อมูลตัวอย่าง + แฮชรหัสผ่านอัตโนมัติตอนสตาร์ท
```
เอกสาร API (Swagger) อัตโนมัติที่ **http://localhost:8000/docs**
> ยังไม่มี PostgreSQL ก็ได้ — ตั้ง `DATABASE_URL=sqlite:///./dev.db` ใน `.env` แล้วรันได้ทันที

### 2) หน้าบ้าน (frontend)
```bash
cd frontend
npm install
cp .env.example .env               # ถ้า backend ไม่ได้อยู่ที่ localhost:8000 ให้แก้ VITE_API_URL
npm run dev                        # เปิดที่ http://localhost:5173
```

---

## บัญชีทดลอง (รหัสผ่าน `demo1234`)
| ผู้ใช้ | ตำแหน่ง | บทบาท (role) |
|---|---|---|
| `khun.se` | เจ้าของกิจการ / ผู้บริหาร | `owner` |
| `somying` | ฝ่ายขาย | `sales` |
| `somchai` | ฝ่ายคลังสินค้า | `wh` |
| `somsak` | ฝ่ายจัดส่ง (ถูกระงับไว้เป็นตัวอย่าง) | `driver` |

## ความปลอดภัยและสิทธิ์ (RBAC)
- **รหัสผ่าน** เก็บเป็นแฮช PBKDF2-SHA256 (มี salt ต่อผู้ใช้) — ครั้งแรกที่สตาร์ท ระบบจะแปลงรหัสผ่านตัวอย่างแบบข้อความธรรมดาเป็นแฮชให้อัตโนมัติ
- **โทเคน** ได้จาก `POST /api/auth/login` ต้องแนบทุกคำขอที่ต้องยืนยันตัวตนในส่วนหัว `Authorization: Bearer <token>` (หน้าบ้านจัดการให้แล้ว)
- **ตรวจสิทธิ์ที่หลังบ้าน** (ปลอมผ่าน query/body ไม่ได้ เพราะบทบาทมาจากโทเคน):

  | การกระทำ | บทบาทที่อนุญาต |
  |---|---|
  | สร้าง/ออก ใบเสนอราคา·ใบแจ้งหนี้·ใบเสร็จ·ยกเลิก | `sales` |
  | ออกใบส่งของ (DO) | `wh` |
  | รับเข้า / ปรับปรุง / เคลม สต็อก · เพิ่ม/แก้ไขสินค้า | `wh` |
  | จัดการสมาชิก | `owner` |
  | รายงานต้นทุน/มูลค่าคงคลัง | เห็นเฉพาะ `owner` |

- `SECRET_KEY` ต้องตั้งเป็นค่าสุ่มยาวในการใช้งานจริง และ**ห้าม commit** ไฟล์ `.env`

## การทดสอบ
```bash
cd backend
pip install -r requirements-dev.txt
set PYTHONPATH=.        # Windows (PowerShell: $env:PYTHONPATH=".")   macOS/Linux: export PYTHONPATH=.
pytest tests -q
```
ชุดทดสอบใช้ฐานข้อมูล SQLite ชั่วคราว (ไม่แตะ PostgreSQL จริง) ครอบคลุม: การเข้าสู่ระบบ/แฮชรหัสผ่าน,
การบังคับให้ล็อกอินก่อน, สิทธิ์ตามบทบาท, การตัด/คืน/กันสต็อกติดลบ, การบังคับเหตุผล/ผู้ตรวจเช็ค และรายงานเปรียบเทียบ 3 ปี

## รายการ API หลัก
| Method | Path | หมายเหตุ |
|---|---|---|
| POST | `/api/auth/login` · GET `/api/auth/me` | เข้าสู่ระบบ (คืนโทเคน) / ตรวจโทเคน |
| GET | `/api/dashboard` | แดชบอร์ด (KPI + กราฟ) |
| GET/POST/PATCH | `/api/products` | สินค้าและสต็อก (เพิ่ม/แก้ไข = `wh`) |
| GET | `/api/biz` · `/api/biz/{no}` · `/api/biz/customers` | เอกสารธุรกิจ |
| POST | `/api/biz/quotes` · `/{no}/invoice` · `/invoices` · `/{no}/receipt` · `/{no}/delivery` · `/{no}/void` | สายงานเอกสาร |
| POST | `/api/stock/receive` · `/adjust` · `/claim` · GET `/api/stock/logs` | งานคลัง + Audit |
| GET | `/api/reports/sales` · `/compare` · `/stock` · `/movement` | รายงาน (บทบาทมาจากโทเคน) |
| GET/POST/PATCH | `/api/users` | จัดการสมาชิก (`owner`) |
