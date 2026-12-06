"""A-01 เข้าสู่ระบบ (ไม่มี 2FA ตามที่ปรับใน Mockup)

หมายเหตุ: นี่เป็นเวอร์ชัน Mockup — ตรวจรหัสผ่านแบบข้อความธรรมดา
ระบบจริงต้องเก็บรหัสเป็นแฮช (bcrypt/argon2) และออก token (JWT/session)
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import User
from ..schemas import LoginRequest

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
def login(body: LoginRequest, session: Session = Depends(get_session)) -> dict:
    key = body.username.strip()
    user = session.exec(
        select(User).where((User.username == key) | (User.email == key))
    ).first()
    if not user or user.password != body.password:
        raise HTTPException(401, "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง")
    if not user.active:
        raise HTTPException(403, "บัญชีถูกระงับการใช้งาน")
    # คืนชื่อฟิลด์ย่อแบบหน้าบ้าน
    return {"u": user.username, "name": user.full_name, "title": user.title, "role": user.role.value}
