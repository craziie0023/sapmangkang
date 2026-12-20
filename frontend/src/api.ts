/**
 * ตัวเชื่อม API ไปยังหลังบ้าน (FastAPI)
 * - ถ้ากำหนด VITE_API_URL จะใช้ค่านั้นตรง ๆ
 * - ถ้าเปิดหน้าบ้านโดยตรงที่พอร์ต 3000/5173/4173 จะเรียกหลังบ้านที่พอร์ต 8000 อัตโนมัติ
 * - ถ้าเปิดผ่าน Nginx Reverse Proxy (เช่น พอร์ต 9000) จะใช้ path ภายใน /api/... โดยตรง
 */
const ENV_API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
const API_URL = ENV_API_URL
  ? ENV_API_URL
  : typeof window !== 'undefined' && ['3000', '5173', '4173'].includes(window.location.port)
    ? `${window.location.protocol}//${window.location.hostname}:8000`
    : '';

// ---------- โทเคนยืนยันตัวตน (เก็บใน localStorage, แนบทุกคำขอ) ----------
const TOKEN_KEY = 'smk.token';
let authToken: string | null = (() => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } })();

export function setAuthToken(t: string | null): void {
  authToken = t;
  try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return authToken ? { ...extra, Authorization: `Bearer ${authToken}` } : extra;
}

/** โทเคนหมดอายุ/ไม่ถูกต้อง: ล้างเซสชันแล้วกลับไปหน้าเข้าสู่ระบบ */
function handleUnauthorized(): void {
  setAuthToken(null);
  try { localStorage.removeItem('smk.auth'); } catch { /* ignore */ }
  if (typeof window !== 'undefined' && !window.location.hash.startsWith('#/login')) {
    window.location.hash = '#/login';
    window.location.reload();
  }
}

/** บทบาท/สิทธิ์ในระบบ */
export type Role = 'owner' | 'sales' | 'wh' | 'driver';

/** ผู้ใช้ที่หลังบ้านส่งกลับ (ตาราง User — ชื่อฟิลด์ย่อแบบ auth.py) */
export interface AuthUser {
  u: string;      // username
  name: string;   // full_name
  title: string;  // ตำแหน่ง
  role: Role;     // สิทธิ์หลัก (ใช้เลือกมุมมองแดชบอร์ด)
  roles?: Role[]; // สิทธิ์ทั้งหมด (1 คนถือได้หลายสิทธิ์); ว่าง = ใช้ role เดี่ยว
}

/** ลำดับความสำคัญของสิทธิ์ — ใช้เลือกสิทธิ์หลักและจัดเรียง */
export const ROLE_ORDER: Role[] = ['owner', 'sales', 'wh', 'driver'];

/** คืนสิทธิ์ทั้งหมดของผู้ใช้ (ถ้าไม่มี roles ใช้ role เดี่ยว) */
export function userRoles(u: { role: Role; roles?: Role[] }): Role[] {
  const rs = u.roles && u.roles.length ? u.roles : [u.role];
  return ROLE_ORDER.filter((r) => rs.includes(r));
}

/** ผู้ใช้มีสิทธิ์ที่ระบุหรือไม่ */
export function hasRole(u: { role: Role; roles?: Role[] }, r: Role): boolean {
  return userRoles(u).includes(r);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** สินค้าในสต็อก (ตาราง Product — ชื่อฟิลด์ย่อแบบ products.py) */
export interface Product {
  id: string; name: string; cat: string; per: string; price: number;
  onhand: number; res: number; avail: number; rop: number; dmg: number;
  cost: number; status: 'ขาย' | 'เลิกจำหน่าย'; note: string | null;
}

/** เรียก GET พร้อมจัดการ error เป็นภาษาไทย */
async function apiGet<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { headers: authHeaders() });
  } catch {
    throw new ApiError(0, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ — ตรวจสอบว่า backend รันอยู่ที่ ' + API_URL);
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401) { handleUnauthorized(); throw new ApiError(401, 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่'); }
  if (!res.ok) throw new ApiError(res.status, (data as { detail?: string })?.detail ?? 'โหลดข้อมูลไม่สำเร็จ');
  return data as T;
}

/** เรียก POST/PATCH ส่ง JSON พร้อมจัดการ error เป็นภาษาไทย */
async function apiSend<T>(method: 'POST' | 'PATCH', path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method, headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ — ตรวจสอบว่า backend รันอยู่ที่ ' + API_URL);
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401) { handleUnauthorized(); throw new ApiError(401, 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่'); }
  if (!res.ok) {
    const d = (data as { detail?: unknown })?.detail;
    throw new ApiError(res.status, typeof d === 'string' ? d : 'บันทึกข้อมูลไม่สำเร็จ');
  }
  return data as T;
}

/** POST /api/auth/login — ตรวจชื่อผู้ใช้/รหัสผ่านกับตาราง User ในฐานข้อมูล */
export async function login(username: string, password: string): Promise<AuthUser> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    throw new ApiError(0, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ — ตรวจสอบว่า backend รันอยู่ที่ ' + API_URL);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data?.detail ?? 'เข้าสู่ระบบไม่สำเร็จ');
  }
  setAuthToken((data as { token?: string }).token ?? null);
  const { u, name, title, role } = data as AuthUser & { token: string };
  return { u, name, title, role };
}

/** ออกจากระบบ: ล้างโทเคนในหน่วยความจำและ localStorage */
export function logout(): void {
  setAuthToken(null);
}

/** GET /api/products — รายการสินค้าและสต็อก (ตาราง Product) */
export function listProducts(): Promise<Product[]> {
  return apiGet<Product[]>('/api/products');
}

/** ข้อมูลสำหรับเพิ่มสินค้าใหม่ (POST) — ตรงกับ ProductCreate ของ backend */
export interface ProductCreate {
  id: string; name: string; category: string; per: string; price: number;
  reorder_point: number; cost: number; status: 'ขาย' | 'เลิกจำหน่าย'; note: string | null;
}
/** ข้อมูลสำหรับแก้ไขสินค้า (PATCH) — ไม่รวมต้นทุน (ระบบคำนวณจากการรับสินค้า) */
export interface ProductUpdate {
  name: string; category: string; per: string; price: number;
  reorder_point: number; status: 'ขาย' | 'เลิกจำหน่าย'; note: string | null;
}

/** POST /api/products — เพิ่มสินค้าใหม่ลงตาราง Product */
export function createProduct(body: ProductCreate): Promise<Product> {
  return apiSend<Product>('POST', '/api/products', body);
}
/** PATCH /api/products/{id} — แก้ไขสินค้าในตาราง Product */
export function updateProduct(id: string, body: ProductUpdate): Promise<Product> {
  return apiSend<Product>('PATCH', `/api/products/${id}`, body);
}

export type OrderStatus = 'quote' | 'expired' | 'pending' | 'ready' | 'partial' | 'comp' | 'closed' | 'cancel';
/** ข้อมูลแดชบอร์ด (A-05) */
export interface Dashboard {
  kpis: {
    sales_this_month: number; sales_change_pct: number;
    pending_orders: number; pending_amount: number; backorder_packs: number;
    low_stock: number; products_total: number; products_selling: number;
    reserved_total: number; damaged_total: number; due_installment2: number;
  };
  sales12: { labels: string[]; data: number[]; orders: number[] };
  low_stock: { id: string; name: string; onhand: number; rop: number; note: string | null }[];
  recent_orders: { id: string; cust: string; total: number; st: OrderStatus }[];
  top5: { label: string; value: number }[];
}

/** GET /api/dashboard — ตัวเลข/กราฟ/ออเดอร์ล่าสุด/สินค้าขายดี */
export function getDashboard(): Promise<Dashboard> {
  return apiGet<Dashboard>('/api/dashboard');
}

// ---------- รายงาน (D-01…D-03) ----------
/** D-01 รายงานการขายรายเดือน/ปี */
export interface SalesReport {
  year: number; hasPrev: boolean; labels: string[];
  rows: { m: number; label: string; sales: number; orders: number; avg: number; prev: number; pct: number; future: boolean }[];
  totals: { sales: number; orders: number; avg: number; prevTotal: number; yoy: number };
  best: { m: number; label: string; sales: number } | null;
}
export function getSalesReport(year: number): Promise<SalesReport> {
  return apiGet<SalesReport>(`/api/reports/sales?year=${year}`);
}

/** D-01b เปรียบเทียบยอดขายย้อนหลัง 3 ปี */
export interface SalesCompare {
  labels: string[];
  years: { year: number; months: number[]; total: number; orders: number; avg: number; yoy: number | null }[];
}
export function getSalesCompare(years = 3): Promise<SalesCompare> {
  return apiGet<SalesCompare>(`/api/reports/compare?years=${years}`);
}

/** D-02 รายงานสินค้าในสต็อก (snapshot) */
export interface StockReport {
  canCost: boolean;
  rows: { id: string; name: string; cat: string; per: string; onhand: number; res: number; avail: number; dmg: number; rop: number; status: string; cost?: number; value?: number }[];
  totals: { items: number; onhand: number; reserved: number; available: number; damaged: number; low: number; stockValue?: number };
}
export function getStockReport(): Promise<StockReport> {
  return apiGet<StockReport>('/api/reports/stock');   // บทบาท (เห็นต้นทุนหรือไม่) หลังบ้านอ่านจากโทเคน
}

/** D-03 รายงานความเคลื่อนไหวสต็อก */
export interface MoveMonth { key: string; label: string }
export interface MovementReport {
  period: string; label: string;
  prevPeriod: string | null; prevLabel: string | null;
  totals: { in: number; out: number; damaged: number; count: number; open: number; close: number };
  perProduct: { id: string; name: string; open: number; in: number; out: number; other: number; close: number }[];
  ledger: { date: string; doc: string; id: string; name: string; type: string; qty: number }[];
}
export function getMovementMonths(): Promise<MoveMonth[]> {
  return apiGet<MoveMonth[]>('/api/reports/movement/months');
}
export function getMovementReport(period: string): Promise<MovementReport> {
  return apiGet<MovementReport>(`/api/reports/movement?period=${period}`);
}

// ---------- ออเดอร์และเอกสาร (B-02 / B-05) ----------
export type PaymentTerm = '100%' | '50/50';
export type PayState = 'paid' | 'due' | 'wait' | 'cheque' | 'partial' | 'void';
export type PayChannel = 'cash' | 'transfer' | 'cheque';

/** บรรทัดสินค้าในออเดอร์ */
export interface OrderLine { p: string; q: number; price: number }

/** Order (รูปย่อแบบ order_core ของหลังบ้าน) */
export interface Order {
  id: string; cust: string; date: string; exp: string | null;
  lines: OrderLine[]; qty: number; sent: number; total: number;
  term: PaymentTerm; paid: number; st: OrderStatus;
}

/** B-02 แถวในรายการ (order_core + ชื่อลูกค้า) */
export interface OrderListItem extends Order { custName: string }

/** ลูกค้าในรายละเอียดออเดอร์ */
export interface OrderCustomer {
  id: string; name: string; type: string; branch: string;
  tax: string; addr: string; email: string;
  ships: { n: string; addr: string; c: string; p: string }[];
}

/** B-05 รายละเอียดออเดอร์เต็มรูป */
export interface OrderDetail extends Order {
  customer: OrderCustomer | null;
  pays: { n: string; amt: number; st: PayState; info: string }[];
  dl: { p: string; q: number; sent: number; res: number }[];
  rounds: { dn: string; r: string; date: string; q: number; st: 'ok' | 'wait' | 'fail' }[];
  docs: { no: string; t: string; date: string; amt: number | null; before: number | null; vat: number | null; tax: boolean; mail: string | null }[];
  claims: { no: string; p: string; q: number; by: string; date: string; st: string }[];
  hist: [string, string, string][];
  claimUntil: string | null; claimOpen: boolean;
  note: string | null; cancelNote: string | null; over: number;
}

/** ข้อมูลยืนยันรับเงิน (ตรงกับ PaymentRequest ของหลังบ้าน) */
export interface PaymentRequest {
  installment_seq: number; channel: PayChannel; amount: number; date?: string;
}
/** ผลลัพธ์หลังยืนยันรับเงิน */
export interface PaymentResult {
  docs: string[]; unlocked: boolean; st: OrderStatus; taxInvoice?: string; message?: string;
}

/** GET /api/orders — รายการออเดอร์ (กรองตามสถานะ/ลูกค้าได้) */
export function listOrders(params?: { status?: OrderStatus; customer?: string }): Promise<OrderListItem[]> {
  const q = new URLSearchParams();
  if (params?.status) q.set('status', params.status);
  if (params?.customer) q.set('customer', params.customer);
  const qs = q.toString();
  return apiGet<OrderListItem[]>(`/api/orders${qs ? `?${qs}` : ''}`);
}

/** GET /api/orders/{id} — รายละเอียดออเดอร์ + เอกสาร */
export function getOrder(id: string): Promise<OrderDetail> {
  return apiGet<OrderDetail>(`/api/orders/${id}`);
}

/** POST /api/orders/{id}/payments — ยืนยันรับเงินและออกใบกำกับภาษี (ย้อนกลับไม่ได้) */
export function confirmPayment(id: string, body: PaymentRequest): Promise<PaymentResult> {
  return apiSend<PaymentResult>('POST', `/api/orders/${id}/payments`, body);
}

// ---------- จัดการสมาชิก (E-04) ----------
/** สมาชิกในระบบ (ตาราง User — ไม่รวมรหัสผ่าน) */
export interface Member {
  id: number; u: string; name: string; title: string;
  email: string; role: Role; roles: Role[]; active: boolean; last: string | null;
}
/** ข้อมูลเพิ่มสมาชิกใหม่ (ตรงกับ UserCreate ของหลังบ้าน) */
export interface MemberCreate {
  username: string; email: string; full_name: string; title: string;
  role: Role; roles?: Role[]; password?: string;
}

/** GET /api/users — รายชื่อสมาชิกทั้งหมด */
export function listUsers(): Promise<Member[]> {
  return apiGet<Member[]>('/api/users');
}
/** POST /api/users — เพิ่มสมาชิกใหม่ */
export function createUser(body: MemberCreate): Promise<Member> {
  return apiSend<Member>('POST', '/api/users', body);
}
/** PATCH /api/users/{id} — แก้ไขข้อมูลสมาชิก */
export interface MemberUpdate { email?: string; full_name?: string; title?: string; role?: Role; roles?: Role[] }
export function updateUser(id: number, body: MemberUpdate): Promise<Member> {
  return apiSend<Member>('PATCH', `/api/users/${id}`, body);
}
/** PATCH /api/users/{id}/active — ระงับ/เปิดใช้งานบัญชี */
export function setUserActive(id: number, active: boolean): Promise<Member> {
  return apiSend<Member>('PATCH', `/api/users/${id}/active?active=${active}`, {});
}

// ---------- เอกสาร A4 (B-09) ----------
/** เอกสารรายใบสำหรับพิมพ์ (ใบเสนอราคา/ใบแจ้งหนี้/ใบเสร็จ-ใบกำกับภาษี) */
export interface DocumentPaper {
  no: string; type: string; date: string; isTax: boolean; mail: string | null;
  company: { name: string; branch: string; addr: string; tax: string; tel: string } | null;
  customer: { name: string; addr: string; tax: string; branch: string } | null;
  order: { id: string; term: PaymentTerm } | null;
  lines: { seq: number; p: string | null; name: string; per: string; qty: number | null; price: number | null; amount: number }[];
  totals: { sub: number; discount: number; before: number; vat: number; total: number };
  ref: string | null; paidNote: string | null;
}

/** GET /api/documents/{no} — ข้อมูลเอกสาร A4 รายใบ */
export function getDocument(no: string): Promise<DocumentPaper> {
  return apiGet<DocumentPaper>(`/api/documents/${encodeURIComponent(no)}`);
}

// ---------- เอกสารธุรกิจ (SD-01/02: QT→INV→RE→DO) ----------
export type DealStatus =
  | 'quote_pending' | 'inv_await_pay' | 'inv_await_ship'
  | 'paid_await_ship' | 'out_for_delivery' | 'shipped_await_pay' | 'completed' | 'void';
export type TradeTerm = 'pay_first' | 'ship_first';
export type BizDocType = 'QT' | 'INV' | 'RE' | 'DO';

/** แถวในรายการเอกสารธุรกิจ */
export interface BizDeal {
  no: string; customer_id: string; custName: string;
  trade_term: TradeTerm | null; status: DealStatus; statusLabel: string;
  date: string; vat_rate: number; subtotal: number; vat: number; grand_total: number;
  is_stock_deducted: boolean; void_reason: string | null; created_by: string;
}
/** รายละเอียดเอกสารธุรกิจเต็มรูป */
export interface BizDealDetail extends BizDeal {
  customer: { id: string; name: string; type: string; branch: string; tax: string; addr: string; email: string } | null;
  lines: { product_id: string; name: string; per: string; qty: number; unit_price: number; discount: number; amount: number }[];
  papers: { no: string; doc_type: BizDocType; typeLabel: string; date: string; source_no: string | null; amount: number; created_by: string }[];
}
export interface BizLineInput { product_id: string; qty: number; unit_price?: number; discount?: number }
export interface BizCustomer { id: string; name: string; branch: string; tax: string; addr: string; tel: string; email: string; type: string; vat_out: number }
export interface NewCustomer { name: string; tax_id?: string; tel?: string; address?: string }

/** ข้อมูลเอกสาร 1 ใบสำหรับพิมพ์เป็นกระดาษ A4 (ใบเสนอราคา/ใบแจ้งหนี้/ใบเสร็จ/ใบส่งของ) */
export interface BizPaperPrint {
  no: string; doc_type: BizDocType; typeLabel: string; isTax: boolean; date: string;
  source_no: string | null; created_by: string;
  deal_no: string; status: DealStatus; statusLabel: string; isVoid: boolean; trade_term: TradeTerm | null;
  company: { name: string; branch: string; addr: string; tax: string; tel: string } | null;
  customer: { name: string; addr: string; tax: string; branch: string } | null;
  lines: { seq: number; product_id: string; name: string; per: string; qty: number; price: number; discount: number; amount: number }[];
  totals: { sub: number; discount: number; before: number; vat: number; vat_rate: number; total: number };
}

export function listDeals(params?: { status?: DealStatus; customer?: string }): Promise<BizDeal[]> {
  const q = new URLSearchParams();
  if (params?.status) q.set('status', params.status);
  if (params?.customer) q.set('customer', params.customer);
  const qs = q.toString();
  return apiGet<BizDeal[]>(`/api/biz${qs ? `?${qs}` : ''}`);
}
export function getDeal(no: string): Promise<BizDealDetail> {
  return apiGet<BizDealDetail>(`/api/biz/${encodeURIComponent(no)}`);
}
export function listBizCustomers(): Promise<BizCustomer[]> {
  return apiGet<BizCustomer[]>('/api/biz/customers');
}
/** เพิ่มลูกค้าใหม่ — ฝ่ายขาย + เจ้าของกิจการ */
export function createCustomer(body: NewCustomer): Promise<BizCustomer> {
  return apiSend<BizCustomer>('POST', '/api/biz/customers', body);
}
/** ข้อมูลเอกสารรายใบสำหรับดู/พิมพ์เป็นกระดาษ A4 */
export function getBizPaper(paperNo: string): Promise<BizPaperPrint> {
  return apiGet<BizPaperPrint>(`/api/biz/papers/${encodeURIComponent(paperNo)}`);
}
/** สร้างใบเสนอราคา (QT) */
export function createQuote(body: { customer_id: string; lines: BizLineInput[]; actor?: string }): Promise<BizDealDetail> {
  return apiSend<BizDealDetail>('POST', '/api/biz/quotes', body);
}
/** ออกใบแจ้งหนี้ (INV) จากใบเสนอราคา */
export function issueInvoiceFromQuote(no: string, body: { trade_term: TradeTerm; actor?: string }): Promise<BizDealDetail> {
  return apiSend<BizDealDetail>('POST', `/api/biz/${encodeURIComponent(no)}/invoice`, body);
}
/** สร้างใบแจ้งหนี้ (INV) โดยตรง */
export function createInvoice(body: { customer_id: string; lines: BizLineInput[]; trade_term: TradeTerm; actor?: string }): Promise<BizDealDetail> {
  return apiSend<BizDealDetail>('POST', '/api/biz/invoices', body);
}
/** ออกใบเสร็จรับเงิน (RE) */
export function issueReceipt(no: string, actor?: string): Promise<BizDealDetail> {
  return apiSend<BizDealDetail>('POST', `/api/biz/${encodeURIComponent(no)}/receipt`, { actor });
}
/** ออกใบส่งของ (DO) — ฝ่ายคลัง */
export function issueDelivery(no: string, actor?: string): Promise<BizDealDetail> {
  return apiSend<BizDealDetail>('POST', `/api/biz/${encodeURIComponent(no)}/delivery`, { actor });
}
/** ยืนยันส่งของสำเร็จ — ฝ่ายจัดส่ง */
export function confirmDelivery(no: string, actor?: string): Promise<BizDealDetail> {
  return apiSend<BizDealDetail>('POST', `/api/biz/${encodeURIComponent(no)}/confirm-delivery`, { actor });
}
/** ยกเลิกเอกสาร (ต้องระบุสาเหตุ) */
export function voidDeal(no: string, reason: string, actor?: string): Promise<BizDealDetail> {
  return apiSend<BizDealDetail>('POST', `/api/biz/${encodeURIComponent(no)}/void`, { reason, actor });
}

// ---------- งานคลังสินค้า (SD-03) ----------
export type AuditLogType =
  | 'STOCK_OUT' | 'STOCK_IN' | 'VOID_RETURN' | 'ADJUST_ADD' | 'ADJUST_SUBTRACT' | 'CLAIM_RESTOCK' | 'CLAIM_DAMAGED' | 'DELIVERED';
export interface AuditEntry {
  id: number; at: string; type: AuditLogType; product_id: string | null;
  qty_change: number; doc_no: string | null; reason: string | null; checker_name: string | null; actor: string;
}
export interface StockOpResult { product: Product; message: string; change?: number }

export function listStockLogs(productId?: string): Promise<AuditEntry[]> {
  return apiGet<AuditEntry[]>(`/api/stock/logs${productId ? `?product_id=${encodeURIComponent(productId)}` : ''}`);
}
/** 3.1 รับสินค้าเข้าคลัง */
export function stockReceive(body: { product_id: string; qty: number; checker_name: string; note?: string; actor?: string }): Promise<StockOpResult> {
  return apiSend<StockOpResult>('POST', '/api/stock/receive', body);
}
/** 3.2 ปรับปรุงยอดสต็อก */
export function stockAdjust(body: { product_id: string; mode: 'add' | 'subtract' | 'set'; qty: number; reason: string; checker_name: string; actor?: string }): Promise<StockOpResult> {
  return apiSend<StockOpResult>('POST', '/api/stock/adjust', body);
}
/** 3.4 บันทึกเคลมสินค้าตีกลับ */
export function stockClaim(body: { product_id: string; kind: 'restock' | 'damaged'; qty: number; reason: string; checker_name: string; actor?: string }): Promise<StockOpResult> {
  return apiSend<StockOpResult>('POST', '/api/stock/claim', body);
}
