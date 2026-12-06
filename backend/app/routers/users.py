"""E-04 จัดการสมาชิก — คืน JSON ด้วยชื่อฟิลด์ย่อแบบหน้าบ้าน (u/last)"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import User
from ..schemas import UserCreate

router = APIRouter(prefix="/api/users", tags=["users"])


def ser(u: User) -> dict:
    """รูปสมาชิกของหน้าบ้าน (Members.tsx): {u, email, role, active, last} — ไม่ส่งรหัสผ่าน"""
    return {"u": u.username, "email": u.email, "role": u.role.value, "active": u.active, "last": u.last_login}


@router.get("")
def list_users(session: Session = Depends(get_session)) -> list[dict]:
    return [ser(u) for u in session.exec(select(User)).all()]


@router.post("", status_code=201)
def create_user(body: UserCreate, session: Session = Depends(get_session)) -> dict:
    if session.exec(select(User).where(User.username == body.username)).first():
        raise HTTPException(409, f"มีชื่อผู้ใช้ {body.username} อยู่แล้ว")
    u = User(**body.model_dump(), active=True, last_login=None)
    session.add(u)
    session.commit()
    session.refresh(u)
    return ser(u)


@router.patch("/{user_id}/active")
def set_active(user_id: int, active: bool, session: Session = Depends(get_session)) -> dict:
    u = session.get(User, user_id)
    if not u:
        raise HTTPException(404, "ไม่พบผู้ใช้")
    u.active = active
    session.add(u)
    session.commit()
    session.refresh(u)
    return ser(u)
