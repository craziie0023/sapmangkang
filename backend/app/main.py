"""จุดเริ่มของ FastAPI — ระบบบริหารคลังและงานขาย โรงงานทรัพย์มั่งคั่ง (หลังบ้าน)

รัน:  uvicorn app.main:app --reload
เอกสาร API อัตโนมัติ:  http://localhost:8000/docs
"""
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session

from .database import create_db_and_tables, engine
from .routers import auth, dashboard, orders, products, reports, users
from .seed import seed, seed_reports

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ตอนสตาร์ท: สร้างตารางและใส่ข้อมูลตัวอย่าง (ครั้งแรกเท่านั้น)
    create_db_and_tables()
    with Session(engine) as session:
        seed(session)
        seed_reports(session)   # idempotent: เติมข้อมูลรายงานแม้ฐานเดิม seed แล้ว
    yield


app = FastAPI(
    title="ระบบบริหารคลังและงานขาย — โรงงานทรัพย์มั่งคั่ง (API)",
    description="หลังบ้าน FastAPI + SQLModel + PostgreSQL · สอดคล้องกับ Mockup (หน้าบ้าน React)",
    version="0.1.0",
    lifespan=lifespan,
)

# อนุญาตให้หน้าบ้าน (React) เรียก API ได้
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:4173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (auth.router, dashboard.router, products.router, orders.router, reports.router, users.router):
    app.include_router(r)


@app.get("/api/health", tags=["health"])
def health() -> dict:
    return {"status": "ok", "service": "sapmangkang-backend"}
