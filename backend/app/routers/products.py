"""C-01 สินค้าและสต็อก — คืน JSON ด้วยชื่อฟิลด์ย่อแบบหน้าบ้าน (cat/res/avail/rop/dmg)"""
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..database import get_session
from ..models import Product, ProductStatus, Role, User
from ..schemas import ProductCreate, ProductUpdate
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/api/products", tags=["products"])
wh_only = require_roles(Role.wh)


def ser(p: Product) -> dict:
    """รูป Product ของหน้าบ้าน (src/types.ts)"""
    return {
        "id": p.id, "name": p.name, "cat": p.category, "per": p.per, "price": p.price,
        "onhand": p.onhand, "res": p.reserved, "avail": p.available, "rop": p.reorder_point,
        "dmg": p.damaged, "cost": p.cost, "status": p.status.value, "note": p.note,
    }


@router.get("")
def list_products(
    session: Session = Depends(get_session),
    q: str | None = None,
    category: str | None = None,
    status: ProductStatus | None = None,
    low: bool = False,
    _: User = Depends(get_current_user),
) -> list[dict]:
    rows = session.exec(select(Product)).all()
    if q:
        ql = q.lower()
        rows = [p for p in rows if ql in p.id.lower() or ql in p.name.lower()]
    if category:
        rows = [p for p in rows if p.category == category]
    if status:
        rows = [p for p in rows if p.status == status]
    if low:
        rows = [p for p in rows if p.onhand < p.reorder_point]
    return [ser(p) for p in rows]


@router.get("/{product_id}")
def get_product(product_id: str, session: Session = Depends(get_session), _: User = Depends(get_current_user)) -> dict:
    p = session.get(Product, product_id)
    if not p:
        raise HTTPException(404, f"ไม่พบสินค้า {product_id}")
    return ser(p)


@router.post("", status_code=201)
def create_product(body: ProductCreate, session: Session = Depends(get_session), _: User = Depends(wh_only)) -> dict:
    if session.get(Product, body.id):
        raise HTTPException(409, f"มีรหัสสินค้า {body.id} อยู่แล้ว")
    p = Product(**body.model_dump())
    session.add(p)
    session.commit()
    session.refresh(p)
    return ser(p)


@router.patch("/{product_id}")
def update_product(product_id: str, body: ProductUpdate, session: Session = Depends(get_session), _: User = Depends(wh_only)) -> dict:
    p = session.get(Product, product_id)
    if not p:
        raise HTTPException(404, f"ไม่พบสินค้า {product_id}")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(p, k, v)
    session.add(p)
    session.commit()
    session.refresh(p)
    return ser(p)
