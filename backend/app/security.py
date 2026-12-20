"""ความปลอดภัย: แฮชรหัสผ่าน (PBKDF2-SHA256) + โทเคนลงลายเซ็น HMAC + ตรวจสิทธิ์ตามบทบาท

ใช้ไลบรารีมาตรฐานของ Python ล้วน (ไม่พึ่ง bcrypt/JWT ภายนอก) เพื่อให้ติดตั้งง่าย
- รหัสผ่านเก็บเป็น  pbkdf2_sha256$<iters>$<salt_hex>$<hash_hex>
- โทเคน:  base64url(payload_json).base64url(hmac_sha256)   payload = {u, role, exp}
ตั้งค่า SECRET_KEY และ TOKEN_TTL_SECONDS ผ่านตัวแปรแวดล้อม (.env)
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time

from fastapi import Depends, Header, HTTPException
from sqlmodel import Session, select

from .database import get_session
from .models import Role, User

SECRET_KEY = os.getenv("SECRET_KEY", "dev-insecure-change-me-please")
TOKEN_TTL = int(os.getenv("TOKEN_TTL_SECONDS", str(8 * 3600)))   # อายุโทเคน (วินาที) ค่าเริ่มต้น 8 ชม.
_ITERS = 200_000


# ---------- รหัสผ่าน ----------
def hash_password(pw: str) -> str:
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), salt, _ITERS)
    return f"pbkdf2_sha256${_ITERS}${salt.hex()}${dk.hex()}"


def is_hashed(stored: str) -> bool:
    return isinstance(stored, str) and stored.startswith("pbkdf2_sha256$")


def verify_password(pw: str, stored: str) -> bool:
    if not is_hashed(stored):
        return False
    try:
        _, iters, salt_hex, hash_hex = stored.split("$")
        dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), bytes.fromhex(salt_hex), int(iters))
        return hmac.compare_digest(dk.hex(), hash_hex)
    except Exception:
        return False


def ensure_hashed_passwords(session: Session) -> int:
    """ครั้งแรกหลังอัปเกรด: แปลงรหัสผ่านแบบข้อความธรรมดาที่ค้างในฐานข้อมูลให้เป็นแฮช"""
    changed = 0
    for u in session.exec(select(User)).all():
        if not is_hashed(u.password):
            u.password = hash_password(u.password)
            session.add(u)
            changed += 1
    if changed:
        session.commit()
    return changed


# ---------- โทเคน ----------
def _b64e(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode("ascii").rstrip("=")


def _b64d(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def _sign(body: str) -> str:
    return _b64e(hmac.new(SECRET_KEY.encode("utf-8"), body.encode("ascii"), hashlib.sha256).digest())


def create_token(username: str, role: str) -> str:
    payload = {"u": username, "role": role, "exp": int(time.time()) + TOKEN_TTL}
    body = _b64e(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    return f"{body}.{_sign(body)}"


def decode_token(token: str) -> dict | None:
    try:
        body, sig = token.split(".")
        if not hmac.compare_digest(sig, _sign(body)):
            return None
        payload = json.loads(_b64d(body))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


# ---------- สิทธิ์หลายบทบาทต่อผู้ใช้ ----------
# ลำดับความสำคัญของบทบาท (ใช้เลือก "สิทธิ์หลัก" เมื่อผู้ใช้มีหลายสิทธิ์)
ROLE_PRIORITY = [Role.owner, Role.sales, Role.wh, Role.driver]


def user_role_set(user: User) -> set[Role]:
    """คืนเซตบทบาททั้งหมดของผู้ใช้ (อ่านจากฟิลด์ roles ที่คั่นด้วย , ; ถ้าว่างใช้ role เดี่ยว)"""
    raw = (getattr(user, "roles", "") or "").strip()
    out: set[Role] = set()
    for r in raw.split(","):
        r = r.strip()
        if not r:
            continue
        try:
            out.add(Role(r))
        except ValueError:
            pass
    return out or {user.role}


def primary_role(roles: set[Role]) -> Role:
    """เลือกบทบาทหลักตามลำดับความสำคัญ"""
    for r in ROLE_PRIORITY:
        if r in roles:
            return r
    return next(iter(roles))


def has_role(user: User, role: Role) -> bool:
    return role in user_role_set(user)


# ---------- Dependency สำหรับตรวจสิทธิ์ ----------
def get_current_user(
    authorization: str | None = Header(default=None),
    session: Session = Depends(get_session),
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "ต้องเข้าสู่ระบบก่อนใช้งาน")
    payload = decode_token(authorization[7:].strip())
    if not payload:
        raise HTTPException(401, "เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่")
    user = session.exec(select(User).where(User.username == payload["u"])).first()
    if not user or not user.active:
        raise HTTPException(403, "บัญชีถูกระงับหรือไม่พบผู้ใช้")
    return user


def require_roles(*roles: Role):
    """สร้าง dependency ที่อนุญาตเฉพาะบทบาทที่กำหนด"""
    allowed = set(roles)

    def dep(user: User = Depends(get_current_user)) -> User:
        if not (user_role_set(user) & allowed):   # อนุญาตถ้ามีบทบาทใดบทบาทหนึ่งที่กำหนด
            raise HTTPException(403, "สิทธิ์ไม่เพียงพอสำหรับการทำรายการนี้")
        return user

    return dep
