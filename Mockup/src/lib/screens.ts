/** รายการหน้าจอ (ฉบับย่อ) + เส้นทาง URL + สิทธิ์ตามตำแหน่ง + เมนูด้านข้าง
 * เหลือเฉพาะส่วนสำคัญ: แดชบอร์ด · ออเดอร์/เอกสารขาย · สินค้าและสต็อก · จัดการสมาชิก */
import { matchPath } from 'react-router-dom';
import type { Role } from '../types';

export interface ScreenDef {
  t: string;          // ชื่อหน้าจอ
  path?: string;      // เส้นทาง (ไม่มี = Modal ที่เปิดบนหน้าอื่น)
  star?: boolean;     // หน้าหลัก
  built?: boolean;
  auth?: boolean;     // หน้าก่อนเข้าสู่ระบบ
  r: Role[];          // ตำแหน่งที่เข้าได้
}
const ALL: Role[] = ['owner', 'sales', 'wh'], OS: Role[] = ['owner', 'sales'], OW: Role[] = ['owner', 'wh'], OO: Role[] = ['owner'];

export const SCREENS: Record<string, ScreenDef> = {
  'A-01': { t: 'เข้าสู่ระบบ', path: '/login', star: true, auth: true, r: [] },
  'A-05': { t: 'หน้าแรก (Dashboard)', path: '/dashboard', star: true, r: ALL },
  'B-02': { t: 'รายการออเดอร์', path: '/orders', star: true, r: OS },
  'B-05': { t: 'รายละเอียดออเดอร์', path: '/orders/:id', star: true, r: OS },
  'B-06': { t: 'ยืนยันรับเงิน', star: true, r: OS },
  'B-08': { t: 'ยืนยันก่อนออกใบกำกับภาษี', star: true, r: OS },
  'B-09': { t: 'ใบเสร็จรับเงิน/ใบกำกับภาษี (A4)', path: '/docs/:no', star: true, r: OS },
  'C-01': { t: 'สินค้าและสต็อก', path: '/products', star: true, r: ALL },
  'D-01': { t: 'รายงานการขาย (เดือน/ปี)', path: '/reports/sales', star: true, r: OS },
  'D-02': { t: 'รายงานสินค้าในสต็อก', path: '/reports/stock', star: true, r: ALL },
  'D-03': { t: 'รายงานความเคลื่อนไหวสต็อก (รายเดือน)', path: '/reports/movement', star: true, r: OW },
  'E-04': { t: 'จัดการสมาชิกและสิทธิ์', path: '/users', star: true, r: OO },
};
export const STAR = Object.keys(SCREENS).filter((k) => SCREENS[k].star);
export const GROUPS: Record<string, string> = { A: 'A ส่วนกลาง', B: 'B งานขาย/เอกสาร', C: 'C สินค้าและสต็อก', D: 'D รายงาน', E: 'E สมาชิก' };
/** หน้าที่ทำเสร็จแล้วในโค้ด */
export const IMPLEMENTED = new Set(Object.keys(SCREENS));

export const allowed = (code: string, role: Role) => {
  const s = SCREENS[code];
  return !!s && (!!s.auth || s.r.includes(role));
};
/** หารหัสหน้าจอจาก URL ปัจจุบัน */
export function codeFromPath(pathname: string): string {
  const entries = Object.entries(SCREENS).filter(([, s]) => s.path)
    .sort((a, b) => (b[1].path!.split('/').length - a[1].path!.split('/').length) || (a[1].path!.includes(':') ? 1 : -1));
  for (const [code, s] of entries) if (matchPath({ path: s.path!, end: true }, pathname)) return code;
  return 'A-05';
}

export type MenuItem = { code: string; label: string; icon: string; badge?: number } | { sec: string };
export const MENU: Record<Exclude<Role, 'driver'>, MenuItem[]> = {
  owner: [
    { code: 'A-05', label: 'หน้าแรก', icon: 'home' },
    { code: 'B-02', label: 'ออเดอร์และเอกสาร', icon: 'doc' },
    { code: 'C-01', label: 'สินค้าและสต็อก', icon: 'box' },
    { sec: 'รายงาน' },
    { code: 'D-01', label: 'รายงานการขาย', icon: 'chart' },
    { code: 'D-02', label: 'รายงานสินค้าในสต็อก', icon: 'clip' },
    { code: 'D-03', label: 'ความเคลื่อนไหวสต็อก', icon: 'shuffle' },
    { sec: '' },
    { code: 'E-04', label: 'จัดการสมาชิก', icon: 'users' },
  ],
  sales: [
    { code: 'A-05', label: 'หน้าแรก', icon: 'home' },
    { code: 'B-02', label: 'ออเดอร์และเอกสาร', icon: 'doc' },
    { code: 'C-01', label: 'สินค้าและสต็อก', icon: 'box' },
    { sec: 'รายงาน' },
    { code: 'D-01', label: 'รายงานการขาย', icon: 'chart' },
    { code: 'D-02', label: 'รายงานสินค้าในสต็อก', icon: 'clip' },
  ],
  wh: [
    { code: 'A-05', label: 'หน้าแรก', icon: 'home' },
    { code: 'C-01', label: 'สินค้าและสต็อก', icon: 'box' },
    { sec: 'รายงาน' },
    { code: 'D-02', label: 'รายงานสินค้าในสต็อก', icon: 'clip' },
    { code: 'D-03', label: 'ความเคลื่อนไหวสต็อก', icon: 'shuffle' },
  ],
};
/** หน้าลูกที่ให้เมนูแม่เป็นสีที่เลือก */
export const PARENT: Record<string, string> = { 'B-05': 'B-02', 'B-09': 'B-02' };
