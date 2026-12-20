"""E-04 จัดการสมาชิก — คืน JSON ด้วยชื่อฟิลด์ย่อแบบหน้าบ้าน (u/last)"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import Role, User
from ..schemas import UserCreate, UserUpdate
from ..security import (
    ROLE_PRIORITY, get_current_user, hash_password, primary_role, require_roles, user_role_set,
)

router = APIRouter(prefix="/api/users", tags=["users"])
owner_only = require_roles(Role.owner)


def _ordered(roles: set[Role]) -> list[Role]:
    """เรียงบทบาทตามลำดับความสำคัญ (owner→sales→wh→driver)"""
    return [r for r in ROLE_PRIORITY if r in roles]


def _apply_roles(u: User, roles: list[Role]) -> None:
    """ตั้งค่าบทบาทหลายสิทธิ์ให้ผู้ใช้ 1 คน (เก็บ role หลัก + roles ทั้งหมด)"""
    rset = set(roles) or {Role.sales}
    ordered = _ordered(rset)
    u.role = primary_role(rset)
    u.roles = ",".join(r.value for r in ordered)


def ser(u: User) -> dict:
    """รูปสมาชิกของหน้าบ้าน (Members.tsx): {id, u, name, title, email, role, roles, active, last} — ไม่ส่งรหัสผ่าน"""
    roles = _ordered(user_role_set(u))
    return {
        "id": u.id, "u": u.username, "name": u.full_name, "title": u.title,
        "email": u.email, "role": u.role.value, "roles": [r.value for r in roles],
        "active": u.active, "last": u.last_login,
    }


@router.get("")
def list_users(session: Session = Depends(get_session), _: User = Depends(owner_only)) -> list[dict]:
    return [ser(u) for u in session.exec(select(User)).all()]


@router.post("", status_code=201)
def create_user(body: UserCreate, session: Session = Depends(get_session), _: User = Depends(owner_only)) -> dict:
    if session.exec(select(User).where(User.username == body.username)).first():
        raise HTTPException(409, f"มีชื่อผู้ใช้ {body.username} อยู่แล้ว")
    data = body.model_dump()
    roles = data.pop("roles", None)
    data.pop("role", None)                       # ตั้งผ่าน _apply_roles แทน
    data["password"] = hash_password(data.get("password") or "demo1234")   # เก็บเป็นแฮชเสมอ
    u = User(**data, role=body.role, active=True, last_login=None)
    _apply_roles(u, roles if roles else [body.role])
    session.add(u)
    session.commit()
    session.refresh(u)
    return ser(u)


@router.patch("/{user_id}")
def update_user(user_id: int, body: UserUpdate, session: Session = Depends(get_session), _: User = Depends(owner_only)) -> dict:
    """แก้ไขข้อมูลสมาชิก (ชื่อ/อีเมล/ตำแหน่ง/บทบาท)"""
    u = session.get(User, user_id)
    if not u:
        raise HTTPException(404, "ไม่พบผู้ใช้")
    data = body.model_dump(exclude_unset=True)
    if "email" in data and not (data["email"] or "").strip():
        raise HTTPException(422, "อีเมลต้องไม่ว่าง")
    if "full_name" in data and not (data["full_name"] or "").strip():
        raise HTTPException(422, "ชื่อ-นามสกุลต้องไม่ว่าง")
    # บทบาทหลายสิทธิ์: ถ้าส่ง roles มา ใช้ชุดนั้น; ถ้าส่งแค่ role เดี่ยวก็ถือเป็นสิทธิ์เดียว
    roles = data.pop("roles", None)
    single = data.pop("role", None)
    if roles is not None:
        _apply_roles(u, [Role(r) for r in roles])
    elif single is not None:
        _apply_roles(u, [Role(single)])
    for k, v in data.items():
        setattr(u, k, v.strip() if isinstance(v, str) else v)
    session.add(u)
    session.commit()
    session.refresh(u)
    return ser(u)


@router.patch("/{user_id}/active")
def set_active(user_id: int, active: bool, session: Session = Depends(get_session), _: User = Depends(owner_only)) -> dict:
    u = session.get(User, user_id)
    if not u:
        raise HTTPException(404, "ไม่พบผู้ใช้")
    u.active = active
    session.add(u)
    session.commit()
    session.refresh(u)
    return ser(u)
