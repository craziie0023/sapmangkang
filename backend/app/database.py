"""การเชื่อมต่อฐานข้อมูล (รูปแบบตามภาพตัวอย่าง SQLModel)

ค่าเริ่มต้นใช้ PostgreSQL ตามที่โครงการกำหนด โดยอ่านจากตัวแปรแวดล้อม DATABASE_URL
(ตั้งค่าในไฟล์ .env) เช่น
    postgresql+psycopg://postgres:postgres@localhost:5432/sapmangkang

ถ้าตั้ง DATABASE_URL เป็น sqlite:///xxx.db ก็ใช้ SQLite ได้ (สำหรับทดสอบเครื่องที่ยังไม่มี Postgres)
"""
import os

from dotenv import load_dotenv
from sqlmodel import Session, SQLModel, create_engine

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/sapmangkang",
)
SQL_ECHO = os.getenv("SQL_ECHO", "false").lower() == "true"

# check_same_thread ใช้เฉพาะ SQLite เท่านั้น (ตามภาพตัวอย่าง) ส่วน Postgres ไม่ต้องใช้
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, echo=SQL_ECHO, connect_args=connect_args)


def create_db_and_tables() -> None:
    """สร้างตารางทั้งหมดจากโมเดล SQLModel"""
    SQLModel.metadata.create_all(engine)


def get_session():
    """Dependency ของ FastAPI: เปิด Session ต่อหนึ่งคำขอ"""
    with Session(engine) as session:
        yield session
