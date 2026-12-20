/** เมนูด้านข้างแยกตามตำแหน่ง (RBAC) — ตอนนี้ทำจริงเฉพาะหน้าสินค้าและสต็อก
 *  หน้าอื่น mark soon ไว้ (คลิกแล้วขึ้นหน้า "กำลังพัฒนา") เพื่อแสดงโครงเมนูตามสิทธิ์ */
import { userRoles, type AuthUser, type Role } from '../api';

export interface MenuItem { to: string; label: string; icon: string; soon?: boolean }

const PRODUCTS: MenuItem = { to: '/products', label: 'สินค้าและสต็อก', icon: 'box' };
const WAREHOUSE: MenuItem = { to: '/stock', label: 'คลังสินค้า', icon: 'box' };
const BIZ: MenuItem = { to: '/biz', label: 'จัดการเอกสารธุรกิจ', icon: 'doc' };
const CUSTOMERS: MenuItem = { to: '/customers', label: 'ลูกค้า', icon: 'user' };
const DELIVERY: MenuItem = { to: '/delivery', label: 'งานจัดส่ง', icon: 'truck' };
const HOME: MenuItem = { to: '/dashboard', label: 'หน้าแรก', icon: 'home' };
const REPORTS: MenuItem = { to: '/reports', label: 'รายงาน', icon: 'chart' };

// ลำดับเมนูมาตรฐาน — ใช้จัดเรียงเมื่อรวมเมนูจากหลายสิทธิ์
const MENU_ORDER = ['/dashboard', '/biz', '/customers', '/products', '/stock', '/delivery', '/reports', '/users'];

export const MENU: Record<AuthUser['role'], MenuItem[]> = {
  owner: [
    HOME,
    BIZ,
    CUSTOMERS,
    PRODUCTS,
    WAREHOUSE,
    REPORTS,
    { to: '/users', label: 'จัดการสมาชิก', icon: 'users' },
  ],
  sales: [
    HOME,
    BIZ,
    CUSTOMERS,
    PRODUCTS,
    REPORTS,
  ],
  wh: [
    HOME,
    BIZ,
    PRODUCTS,
    WAREHOUSE,
    REPORTS,
  ],
  driver: [HOME, DELIVERY, PRODUCTS],
};

export const ROLE_LABEL: Record<AuthUser['role'], string> = {
  owner: 'เจ้าของกิจการ', sales: 'ฝ่ายขาย', wh: 'ฝ่ายคลังสินค้า', driver: 'ฝ่ายจัดส่ง',
};

/** รวมเมนูจากทุกสิทธิ์ของผู้ใช้ (ไม่ซ้ำ) แล้วจัดเรียงตามลำดับมาตรฐาน */
export function menuFor(user: { role: Role; roles?: Role[] }): MenuItem[] {
  const map = new Map<string, MenuItem>();
  for (const r of userRoles(user)) for (const it of MENU[r] ?? []) if (!map.has(it.to)) map.set(it.to, it);
  return [...map.values()].sort((a, b) => {
    const ia = MENU_ORDER.indexOf(a.to), ib = MENU_ORDER.indexOf(b.to);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}

/** ป้ายสิทธิ์รวม เช่น "ฝ่ายขาย + ฝ่ายจัดส่ง" */
export function rolesLabel(user: { role: Role; roles?: Role[] }): string {
  return userRoles(user).map((r) => ROLE_LABEL[r]).join(' + ');
}
