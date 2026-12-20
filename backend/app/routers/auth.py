"""A-01 เข้าสู่ระบบ — ตรวจรหัสผ่านจากแฮช (PBKDF2) และออกโทเคนลงลายเซ็น (HMAC)

โทเคนที่ได้ต้องแนบมาในส่วนหัว  Authorization: Bearer <token>  ของทุกคำขอที่ต้องยืนยันตัวตน
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import User
from ..schemas import LoginRequest
from ..security import (
    ROLE_PRIORITY, create_token, get_current_user, user_role_set, verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _roles(user: User) -> list[str]:
    """รายการสิทธิ์ของผู้ใช้ เรียงตามลำดับความสำคัญ"""
    s = user_role_set(user)
    return [r.value for r in ROLE_PRIORITY if r in s]


@router.post("/login")
def login(body: LoginRequest, session: Session = Depends(get_session)) -> dict:
    key = body.username.strip()
    user = session.exec(
        select(User).where((User.username == key) | (User.email == key))
    ).first()
    if not user or not verify_password(body.password, user.password):
        raise HTTPException(401, "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง")
    if not user.active:
        raise HTTPException(403, "บัญชีถูกระงับการใช้งาน")
    token = create_token(user.username, user.role.value)
    # คืนชื่อฟิลด์ย่อแบบหน้าบ้าน + โทเคน
    return {"token": token, "u": user.username, "name": user.full_name, "title": user.title,
            "role": user.role.value, "roles": _roles(user)}


@router.get("/me")
def me(user: User = Depends(get_current_user)) -> dict:
    """ตรวจว่าโทเคนยังใช้ได้และคืนข้อมูลผู้ใช้ปัจจุบัน"""
    return {"u": user.username, "name": user.full_name, "title": user.title,
            "role": user.role.value, "roles": _roles(user)}
