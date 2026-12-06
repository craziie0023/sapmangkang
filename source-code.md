# ซอร์สโค้ด Mockup (หน้าบ้าน) — โรงงานทรัพย์มั่งคั่ง

> React 18 + TypeScript + Vite · รวมไฟล์โค้ดทั้งหมดในโฟลเดอร์ `Mockup/` ไว้ที่เดียว
> สร้างเมื่อ: 2026-12-06 15:04

## สารบัญไฟล์

- [`package.json`](#package-json)
- [`tsconfig.json`](#tsconfig-json)
- [`vite.config.ts`](#vite-config-ts)
- [`index.html`](#index-html)
- [`src/main.tsx`](#src-main-tsx)
- [`src/App.tsx`](#src-App-tsx)
- [`src/store.ts`](#src-store-ts)
- [`src/types.ts`](#src-types-ts)
- [`src/data/seed.ts`](#src-data-seed-ts)
- [`src/data/reports.ts`](#src-data-reports-ts)
- [`src/api/mockApi.ts`](#src-api-mockApi-ts)
- [`src/lib/screens.ts`](#src-lib-screens-ts)
- [`src/lib/format.ts`](#src-lib-format-ts)
- [`src/lib/excel.ts`](#src-lib-excel-ts)
- [`src/layouts/AppShell.tsx`](#src-layouts-AppShell-tsx)
- [`src/components/Icon.tsx`](#src-components-Icon-tsx)
- [`src/components/ui.tsx`](#src-components-ui-tsx)
- [`src/components/MockBar.tsx`](#src-components-MockBar-tsx)
- [`src/components/Modal.tsx`](#src-components-Modal-tsx)
- [`src/components/Charts.tsx`](#src-components-Charts-tsx)
- [`src/modals/ModalHost.tsx`](#src-modals-ModalHost-tsx)
- [`src/modals/PaymentModals.tsx`](#src-modals-PaymentModals-tsx)
- [`src/pages/Dashboard.tsx`](#src-pages-Dashboard-tsx)
- [`src/pages/Placeholders.tsx`](#src-pages-Placeholders-tsx)
- [`src/pages/auth/AuthLayout.tsx`](#src-pages-auth-AuthLayout-tsx)
- [`src/pages/auth/Login.tsx`](#src-pages-auth-Login-tsx)
- [`src/pages/sales/OrderList.tsx`](#src-pages-sales-OrderList-tsx)
- [`src/pages/sales/OrderDetail.tsx`](#src-pages-sales-OrderDetail-tsx)
- [`src/pages/sales/TaxInvoice.tsx`](#src-pages-sales-TaxInvoice-tsx)
- [`src/pages/stock/Products.tsx`](#src-pages-stock-Products-tsx)
- [`src/pages/admin/Members.tsx`](#src-pages-admin-Members-tsx)
- [`src/pages/reports/SalesReport.tsx`](#src-pages-reports-SalesReport-tsx)
- [`src/pages/reports/StockReport.tsx`](#src-pages-reports-StockReport-tsx)
- [`src/pages/reports/StockMovement.tsx`](#src-pages-reports-StockMovement-tsx)
- [`src/styles.css`](#src-styles-css)

---

## `package.json`

<sub>26 บรรทัด</sub>

```json
{
  "name": "sapmangkang-frontend",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "description": "หน้าบ้าน (Frontend) ระบบบริหารคลังและงานขาย โรงงานทรัพย์มั่งคั่ง — Mockup ด้วย React + TypeScript",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "typecheck": "tsc --noEmit",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-router-dom": "6.28.0",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/react": "18.3.12",
    "@types/react-dom": "18.3.1",
    "@vitejs/plugin-react": "4.3.4",
    "typescript": "5.6.3",
    "vite": "5.4.11"
  }
}
```

## `tsconfig.json`

<sub>17 บรรทัด</sub>

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vite/client"]
  },
  "include": ["src", "vite.config.ts"]
}
```

## `vite.config.ts`

<sub>9 บรรทัด</sub>

```tsx
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' + HashRouter → ไฟล์ใน dist/ เปิดได้ทุกที่ (ไม่ต้องตั้งค่าเซิร์ฟเวอร์)
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173 },
});
```

## `index.html`

<sub>16 บรรทัด</sub>

```html
<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%23F97316%22/%3E%3C/svg%3E" />
    <title>ระบบบริหารคลังและงานขาย — โรงงานทรัพย์มั่งคั่ง</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## `src/main.tsx`

<sub>19 บรรทัด</sub>

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { codeFromPath, SCREENS } from './lib/screens';
import { state } from './store';
import './styles.css';

// เปิดลิงก์ตรงไปหน้าใดหน้าหนึ่ง → เลือกตำแหน่งที่เข้าหน้านั้นได้ให้อัตโนมัติ
const path = window.location.hash.replace(/^#/, '').split('?')[0];
if (path && path !== '/login') {
  const sc = SCREENS[codeFromPath(path)];
  if (sc && !sc.auth && !sc.r.includes(state.role)) state.role = sc.r[0];
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

## `src/App.tsx`

<sub>45 บรรทัด</sub>

```tsx
/** เส้นทางของแอป (react-router) — ฉบับย่อ เหลือเฉพาะหน้าหลัก */
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MockBar } from './components/MockBar';
import { Icon } from './components/Icon';
import { AppShell } from './layouts/AppShell';
import { ModalHost } from './modals/ModalHost';
import { useApp } from './store';
import Login from './pages/auth/Login';
import Dashboard from './pages/Dashboard';
import OrderList from './pages/sales/OrderList';
import OrderDetail from './pages/sales/OrderDetail';
import TaxInvoice from './pages/sales/TaxInvoice';
import Products from './pages/stock/Products';
import Members from './pages/admin/Members';
import SalesReport from './pages/reports/SalesReport';
import StockReport from './pages/reports/StockReport';
import StockMovement from './pages/reports/StockMovement';

function Toasts() {
  const { toasts } = useApp();
  return <div id="toast" aria-live="polite">{toasts.slice(-3).map((t) => <div key={t.id} className="toast"><Icon n={t.err ? 'alert' : 'check'} /><span>{t.msg}</span></div>)}</div>;
}

const PAGES = [
  ['/dashboard', <Dashboard />], ['/orders', <OrderList />], ['/orders/:id', <OrderDetail />],
  ['/docs/:no', <TaxInvoice />], ['/products', <Products />], ['/users', <Members />],
  ['/reports/sales', <SalesReport />], ['/reports/stock', <StockReport />], ['/reports/movement', <StockMovement />],
] as const;

export default function App() {
  return (
    <HashRouter>
      <MockBar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<AppShell />}>
          {PAGES.map(([p, el]) => <Route key={p} path={p} element={el} />)}
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <ModalHost />
      <Toasts />
    </HashRouter>
  );
}
```

## `src/store.ts`

<sub>69 บรรทัด</sub>

```tsx
/**
 * สถานะของแอปฝั่งหน้าบ้าน (ไม่ใช้ไลบรารีเพิ่ม)
 * - state.db  = ข้อมูลที่จะมาจากหลังบ้าน (ตอนนี้ใช้ seed แทน)
 * - state.*   = สถานะหน้าจอ เช่น ตำแหน่งผู้ใช้ Modal ที่เปิดอยู่ แจ้งเตือน
 * แก้ไข state แล้วเรียก commit() เพื่อให้หน้าจอวาดใหม่
 */
import { useSyncExternalStore } from 'react';
import { createSeed } from './data/seed';
import type { PayChannel, Role } from './types';

export type Device = 'desktop' | 'm390' | 'm360';
export interface PaymentDraft {
  oid: string; idx: number; ch: PayChannel; recv: string; date: string; slip: boolean;
  acct: number; bank: string; chqNo: string; chqDate: string;
}
export type ModalState =
  | { type: 'b06'; draft: PaymentDraft }
  | { type: 'b08'; draft: PaymentDraft }
  | { type: 'pdpa' }
  | { type: 'product'; id?: string }
  | null;

export interface QuoteLine { p: string; q: string; price: string; dt: '%' | '฿'; d: string }
export interface QuoteDraft {
  no: string; rev: string; cust: string; ship: number; date: string; exp: string;
  term: '100%' | '50/50'; vat: 'ex' | 'in'; lines: QuoteLine[]; bill: string; billT: '%' | '฿'; note: string; done: string | null;
}

export const state = {
  db: createSeed(),
  role: 'owner' as Role,
  device: 'desktop' as Device,
  modal: null as ModalState,
  notifOpen: false,
  readN: {} as Record<number, boolean>,
  offline: false,
  jobsEmpty: false,
  /** เลขลำดับเอกสารถัดไป (หลังบ้านจริงจะออกเลขด้วย sequence ในฐานข้อมูล) */
  seq: { TX: 6, RC: 1, IV: 8, SO: 6, CN: 1, GR: 4 },
  quote: null as QuoteDraft | null,
  toasts: [] as { id: number; msg: string; err?: boolean }[],
};
export type AppState = typeof state;

let version = 0;
const listeners = new Set<() => void>();
export function commit() { version++; listeners.forEach((l) => l()); }
export function useApp(): AppState {
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => version);
  return state;
}

export function toast(msg: string, err?: boolean) {
  const id = Date.now() + Math.random();
  state.toasts.push({ id, msg, err });
  commit();
  setTimeout(() => { state.toasts = state.toasts.filter((t) => t.id !== id); commit(); }, 3800);
}
export const openModal = (m: ModalState) => { state.modal = m; commit(); };
export const closeModal = () => { state.modal = null; commit(); };
export const setRole = (r: Role) => { state.role = r; if (r === 'driver' && state.device === 'desktop') state.device = 'm390'; commit(); };

/** ตัวช่วยค้นหาข้อมูล */
export const P = (id: string) => state.db.products.find((p) => p.id === id)!;
export const C = (id: string) => state.db.customers[id];
export const O = (id: string) => state.db.orders.find((o) => o.id === id);
export const J = (id: string) => state.db.jobs.find((j) => j.id === id) ?? state.db.jobs[0];
export const lowStock = () => state.db.products.filter((p) => p.onhand < p.rop && p.status === 'ขาย');
export const pendingCash = () => state.db.cash.filter((c) => c.st === 'pending');
```

## `src/types.ts`

<sub>53 บรรทัด</sub>

```tsx
/**
 * ชนิดข้อมูลกลาง (Domain types)
 * ออกแบบให้ตรงกับตารางในฐานข้อมูลที่จะทำจริง (PostgreSQL) และ DTO ของหลังบ้าน
 * เมื่อทำหลังบ้านจริง ให้ย้ายไฟล์นี้ไปเป็นแพ็กเกจกลางที่หน้าบ้านและหลังบ้านใช้ร่วมกัน
 */
export type Role = 'owner' | 'sales' | 'wh' | 'driver';
export type OrderStatus = 'quote' | 'expired' | 'pending' | 'ready' | 'partial' | 'comp' | 'closed' | 'cancel';
export type PayChannel = 'cash' | 'transfer' | 'cheque';
export type PaymentTerm = '100%' | '50/50';

export interface ShipAddress { n: string; addr: string; c: string; p: string }
export interface Customer {
  id: string; name: string; type: 'นิติบุคคล' | 'บุคคลธรรมดา'; branch: string;
  tax: string; addr: string; email: string; ships: ShipAddress[];
}
export interface Product {
  id: string; name: string; cat: string; per: string; price: number;
  onhand: number; res: number; avail: number; rop: number; dmg: number;
  cost: number; status: 'ขาย' | 'เลิกจำหน่าย'; note?: string;
}
export interface Vendor { id: string; name: string }
export interface OrderLine { p: string; q: number; price: number }
export interface Order {
  id: string; cust: string; date: string; exp?: string; lines: OrderLine[];
  qty: number; sent: number; total: number; term: PaymentTerm; paid: number; st: OrderStatus;
}
export type PayState = 'paid' | 'due' | 'wait' | 'cheque' | 'partial' | 'void';
export interface Installment { n: string; amt: number; st: PayState; info: string }
export interface DeliveryLine { p: string; q: number; sent: number; res: number }
export interface Round { dn: string; r: string; date: string; q: number; st: 'ok' | 'wait' | 'fail' }
export interface DocRef {
  no: string; t: string; date: string; amt?: number; before?: number; vat?: number;
  tax?: boolean; mail?: string;
}
export interface Claim { no: string; p: string; q: number; by: string; date: string; st: string }
export type HistoryRow = [time: string, user: string, action: string];
export interface OrderDetail {
  pays: Installment[]; dl: DeliveryLine[]; rounds: Round[]; docs: DocRef[]; claims: Claim[];
  claimUntil?: string; claimOpen?: boolean; note?: string; cancelNote?: string; over?: number;
  hist: HistoryRow[];
}
export interface Job {
  id: string; dn: string; order: string; cust: string; ship: number;
  lines: { p: string; q: number }[]; type: 'ส่งปกติ' | 'ส่งยอดค้าง' | 'ส่งชดเชย';
  round: string; collect: number; inv?: string; st: 'todo' | 'done' | 'fail';
  paidDone?: boolean; failReason?: string;
}
export interface CashItem {
  id: number; emp: string; doc: string; order: string; cust: string;
  amt: number; time: string; old: boolean; st: 'pending' | 'done';
}
export interface CashHandover { date: string; emp: string; n: number; amt: number; recv: number; by: string; note: string }
export interface Notification { id: number; r: Role[]; ic: string; t: string; s: string; to: string; read?: boolean }
```

## `src/data/seed.ts`

<sub>124 บรรทัด</sub>

```tsx
/**
 * ข้อมูลตัวอย่างตามข้อ 9 ของเอกสาร Mockup UI Specification
 * ใช้แทนฐานข้อมูลระหว่างทำหน้าบ้าน — เมื่อมีหลังบ้านจริง ข้อมูลชุดนี้จะย้ายไปเป็น seed ของฐานข้อมูล
 */
import type {
  CashHandover, CashItem, Customer, Job, Notification, Order, OrderDetail, Product, Role, Vendor,
} from '../types';

export const ROLES: Record<Role, { name: string; title: string; short: string; av: string }> = {
  owner: { name: 'คุณเส', title: 'เจ้าของกิจการ', short: 'เจ้าของ', av: 'เส' },
  sales: { name: 'สมหญิง ใจดี', title: 'ฝ่ายขาย', short: 'ฝ่ายขาย', av: 'สญ' },
  wh: { name: 'สมชาย รักงาน', title: 'ฝ่ายคลังสินค้า', short: 'ฝ่ายคลัง', av: 'สช' },
  driver: { name: 'สมศักดิ์ ส่งไว', title: 'ฝ่ายจัดส่ง', short: 'ฝ่ายจัดส่ง', av: 'สศ' },
};
export const ACCOUNTS: { u: string; email: string; role: Role }[] = [
  { u: 'khun.se', email: 'se@sm-factory.example', role: 'owner' },
  { u: 'somying', email: 'somying@sm-factory.example', role: 'sales' },
  { u: 'somchai', email: 'somchai@sm-factory.example', role: 'wh' },
  { u: 'somsak', email: 'somsak@sm-factory.example', role: 'driver' },
];
export const COMPANY = {
  name: 'โรงงานทรัพย์มั่งคั่ง', branch: 'สำนักงานใหญ่',
  addr: '88/8 หมู่ 8 ตำบลตัวอย่าง อำเภอเมืองสมมติ จังหวัดสมุทรปราการ 10280 (ที่อยู่สมมติ)',
  tax: '0-0000-00000-00-0', tel: '02-000-0000',
};
export const SALES12 = {
  labels: ['ธ.ค. 68', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.'],
  data: [38200, 35400, 41800, 39600, 44100, 47900, 32500, 36800, 42300, 40700, 44450, 48265],
};
export const SALES_PREV = [31200, 36500, 37900, 39800, 41200, 33900, 34100, 38800, 39900, 41600, 42100];
export const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export const SPECIAL: Record<string, Record<string, number>> = { 'C-002': { 'P-003': 530 } };

export function createSeed() {
  const customers: Record<string, Customer> = {
    'C-001': { id: 'C-001', name: 'บริษัท ตัวอย่างการพิมพ์ จำกัด', type: 'นิติบุคคล', branch: 'สำนักงานใหญ่', tax: '0-0000-00000-01-1', addr: '99/9 ถนนตัวอย่าง แขวงสมมติ เขตทดสอบ กรุงเทพฯ 10110', email: 'account@tuayang-print.example',
      ships: [{ n: 'โกดัง 2', addr: '99/9 ถนนตัวอย่าง แขวงสมมติ เขตทดสอบ กรุงเทพฯ 10110', c: 'คุณวิไล', p: '02-000-1001' }, { n: 'สำนักงานใหญ่', addr: '12 อาคารตัวอย่าง ชั้น 3 ถนนสมมติ เขตทดสอบ กรุงเทพฯ 10110', c: 'คุณอนันต์', p: '02-000-1002' }] },
    'C-002': { id: 'C-002', name: 'บริษัท สมมติเทรดดิ้ง จำกัด', type: 'นิติบุคคล', branch: 'สาขาที่ 00001', tax: '0-0000-00000-02-2', addr: '123 หมู่ 4 ตำบลสมมติ อำเภอเมือง จังหวัดนนทบุรี 11000', email: 'ap@sommut-trading.example',
      ships: [{ n: 'สาขาที่ 00001', addr: '123 หมู่ 4 ตำบลสมมติ อำเภอเมือง จังหวัดนนทบุรี 11000', c: 'คุณประเสริฐ', p: '02-000-2002' }] },
    'C-003': { id: 'C-003', name: 'ร้านเครื่องเขียนตัวอย่าง (คุณมานี)', type: 'บุคคลธรรมดา', branch: '–', tax: '3-0000-00000-03-3', addr: '45 ซอยตัวอย่าง 3 ถนนทดลอง เขตสมมติ กรุงเทพฯ 10200', email: 'manee.shop@example.com',
      ships: [{ n: 'หน้าร้าน', addr: '45 ซอยตัวอย่าง 3 ถนนทดลอง เขตสมมติ กรุงเทพฯ 10200', c: 'คุณมานี', p: '08-0000-3003' }] },
  };
  const products: Product[] = [
    { id: 'P-001', name: 'ปากกาลูกลื่นสีน้ำเงิน', cat: 'ปากกาและดินสอ', per: '12 ด้าม', price: 100, onhand: 0, res: 0, avail: 0, rop: 10, dmg: 0, cost: 68.5, status: 'ขาย', note: 'ค้างส่ง 2 แพ็ค (SO-256911-0001)' },
    { id: 'P-002', name: 'ดินสอไม้ 2B', cat: 'ปากกาและดินสอ', per: '12 แท่ง', price: 60, onhand: 45, res: 5, avail: 40, rop: 15, dmg: 0, cost: 38, status: 'ขาย' },
    { id: 'P-003', name: 'กระดาษถ่ายเอกสาร A4 80 แกรม', cat: 'กระดาษ', per: '5 รีม', price: 550, onhand: 30, res: 1, avail: 29, rop: 10, dmg: 1, cost: 452.25, status: 'ขาย', note: 'จองส่งชดเชย 1 แพ็ค (CL-256911-0001)' },
    { id: 'P-004', name: 'สมุดปกอ่อน 60 แผ่น', cat: 'สมุด', per: '12 เล่ม', price: 180, onhand: 25, res: 0, avail: 25, rop: 10, dmg: 0, cost: 118, status: 'ขาย' },
    { id: 'P-005', name: 'ยางลบดินสอ', cat: 'อุปกรณ์เครื่องเขียน', per: '20 ก้อน', price: 90, onhand: 8, res: 0, avail: 8, rop: 10, dmg: 0, cost: 54, status: 'ขาย' },
    { id: 'P-006', name: 'แฟ้มสันกว้าง 3 นิ้ว', cat: 'แฟ้มและอุปกรณ์สำนักงาน', per: '6 เล่ม', price: 390, onhand: 12, res: 0, avail: 12, rop: 5, dmg: 0, cost: 265, status: 'ขาย' },
  ];
  const vendors: Vendor[] = [
    { id: 'V-001', name: 'บริษัท เครื่องเขียนไทยตัวอย่าง จำกัด' },
    { id: 'V-002', name: 'บริษัท กระดาษสมมติ จำกัด' },
    { id: 'V-003', name: 'ห้างหุ้นส่วนจำกัด ทดสอบซัพพลาย' },
  ];
  const orders: Order[] = [
    { id: 'SO-256911-0001', cust: 'C-001', date: '3 พ.ย. 2569', lines: [{ p: 'P-001', q: 10, price: 100 }], qty: 10, sent: 8, total: 1070, term: '50/50', paid: 535, st: 'partial' },
    { id: 'SO-256911-0002', cust: 'C-002', date: '18 พ.ย. 2569', lines: [{ p: 'P-003', q: 4, price: 550 }], qty: 4, sent: 0, total: 2354, term: '100%', paid: 0, st: 'pending' },
    { id: 'SO-256911-0003', cust: 'C-003', date: '5 พ.ย. 2569', lines: [{ p: 'P-002', q: 5, price: 60 }], qty: 5, sent: 5, total: 321, term: '100%', paid: 321, st: 'closed' },
    { id: 'SO-256911-0004', cust: 'C-001', date: '10 พ.ย. 2569', lines: [{ p: 'P-003', q: 2, price: 550 }], qty: 2, sent: 2, total: 1177, term: '50/50', paid: 1177, st: 'comp' },
    { id: 'QT-256910-0015', cust: 'C-003', date: '26 ต.ค. 2569', exp: '25 พ.ย. 2569', lines: [{ p: 'P-004', q: 3, price: 180 }], qty: 3, sent: 0, total: 577.8, term: '100%', paid: 0, st: 'quote' },
    { id: 'QT-256910-0012', cust: 'C-002', date: '15 ต.ค. 2569', exp: '14 พ.ย. 2569', lines: [{ p: 'P-006', q: 3, price: 390 }], qty: 3, sent: 0, total: 1251.9, term: '100%', paid: 0, st: 'expired' },
    { id: 'SO-256911-0005', cust: 'C-003', date: '12 พ.ย. 2569', lines: [{ p: 'P-004', q: 2, price: 180 }], qty: 2, sent: 0, total: 385.2, term: '100%', paid: 0, st: 'cancel' },
  ];
  const details: Record<string, OrderDetail> = {
    'SO-256911-0001': {
      pays: [{ n: 'งวดที่ 1 (50%)', amt: 535, st: 'paid', info: 'รับแล้ว 4 พ.ย. 2569 · โอนเงิน · TX-256911-0001' }, { n: 'งวดที่ 2 (50%)', amt: 535, st: 'due', info: 'เก็บพร้อมรอบส่งสุดท้าย · IV-256911-0002' }],
      dl: [{ p: 'P-001', q: 10, sent: 8, res: 0 }],
      rounds: [{ dn: 'DN-256911-0001', r: 'รอบที่ 1', date: '6 พ.ย. 2569', q: 8, st: 'ok' }, { dn: 'DN-256911-0002', r: 'รอบที่ 2 (รอบสุดท้าย)', date: 'รอสินค้าเข้า', q: 2, st: 'wait' }],
      docs: [
        { no: 'QT-256911-0001', t: 'ใบเสนอราคา', date: '1 พ.ย. 2569', amt: 1070 },
        { no: 'IV-256911-0001', t: 'ใบแจ้งหนี้ (งวดที่ 1)', date: '3 พ.ย. 2569', amt: 535 },
        { no: 'TX-256911-0001', t: 'ใบเสร็จรับเงิน/ใบกำกับภาษี', date: '4 พ.ย. 2569', amt: 535, before: 500, vat: 35, tax: true, mail: 'ส่งแล้ว 5 พ.ย. · EMS EF123456789TH' },
        { no: 'DN-256911-0001', t: 'ใบส่งสินค้า รอบที่ 1', date: '6 พ.ย. 2569' },
        { no: 'TX-256911-0002', t: 'ใบกำกับภาษี (ส่งมอบรอบที่ 1)', date: '6 พ.ย. 2569', amt: 321, before: 300, vat: 21, tax: true, mail: 'ส่งแล้ว 7 พ.ย. · EMS EF123456792TH' },
        { no: 'IV-256911-0002', t: 'ใบแจ้งหนี้ (งวดที่ 2)', date: '6 พ.ย. 2569', amt: 535 },
      ],
      claims: [], claimUntil: '13 พ.ย. 2569', claimOpen: false,
      note: 'รอสินค้าเข้า 2 แพ็ค — เมื่อรับสินค้า (C-03) ระบบจะเข้าคิวจัดสรร (C-05) ให้อัตโนมัติ',
      hist: [['1 พ.ย. 2569 09:12', 'สมหญิง ใจดี', 'สร้างใบเสนอราคา QT-256911-0001'], ['3 พ.ย. 2569 10:30', 'สมหญิง ใจดี', 'ลูกค้ายืนยัน · ออกใบแจ้งหนี้ IV-256911-0001 (งวดที่ 1)'], ['4 พ.ย. 2569 14:05', 'สมหญิง ใจดี', 'ยืนยันรับเงินงวดที่ 1 (โอนเงิน 535.00) · ออก TX-256911-0001'], ['5 พ.ย. 2569 11:20', 'สมหญิง ใจดี', 'บันทึกส่งต้นฉบับ TX-256911-0001 เลขพัสดุ EF123456789TH'], ['6 พ.ย. 2569 08:40', 'สมชาย รักงาน', 'ยืนยันสินค้าออกจากคลัง DN-256911-0001 · 8 แพ็ค · ตั้งยอดค้างส่ง 2 แพ็ค'], ['6 พ.ย. 2569 13:15', 'สมศักดิ์ ส่งไว', 'ยืนยันส่งมอบรอบที่ 1 · ระบบออก TX-256911-0002 และ IV-256911-0002']],
    },
    'SO-256911-0002': {
      pays: [{ n: 'ชำระเต็มจำนวน (100%)', amt: 2354, st: 'due', info: 'ใบแจ้งหนี้ IV-256911-0007' }],
      dl: [{ p: 'P-003', q: 4, sent: 0, res: 0 }], rounds: [],
      docs: [{ no: 'QT-256911-0005', t: 'ใบเสนอราคา', date: '16 พ.ย. 2569', amt: 2354 }, { no: 'IV-256911-0007', t: 'ใบแจ้งหนี้', date: '18 พ.ย. 2569', amt: 2354 }],
      claims: [], note: 'ระบบจะจองสินค้าและปลดล็อกการจัดส่งเมื่อรับชำระครบ',
      hist: [['16 พ.ย. 2569 10:02', 'สมหญิง ใจดี', 'สร้างใบเสนอราคา QT-256911-0005'], ['18 พ.ย. 2569 09:45', 'สมหญิง ใจดี', 'ลูกค้ายืนยัน · ออกใบแจ้งหนี้ IV-256911-0007']],
    },
    'SO-256911-0003': {
      pays: [{ n: 'ชำระเต็มจำนวน (100%)', amt: 321, st: 'paid', info: 'รับแล้ว 7 พ.ย. 2569 · โอนเงิน · TX-256911-0003' }],
      dl: [{ p: 'P-002', q: 5, sent: 5, res: 0 }], rounds: [{ dn: 'DN-256911-0003', r: 'รอบที่ 1', date: '8 พ.ย. 2569', q: 5, st: 'ok' }],
      docs: [{ no: 'QT-256911-0002', t: 'ใบเสนอราคา', date: '5 พ.ย. 2569', amt: 321 }, { no: 'IV-256911-0003', t: 'ใบแจ้งหนี้', date: '6 พ.ย. 2569', amt: 321 }, { no: 'TX-256911-0003', t: 'ใบเสร็จรับเงิน/ใบกำกับภาษี', date: '7 พ.ย. 2569', amt: 321, before: 300, vat: 21, tax: true, mail: 'ส่งแล้ว 9 พ.ย. · EMS EF123456801TH' }, { no: 'DN-256911-0003', t: 'ใบส่งสินค้า รอบที่ 1', date: '8 พ.ย. 2569' }],
      claims: [], claimUntil: '15 พ.ย. 2569', claimOpen: false, hist: [['8 พ.ย. 2569 15:10', 'สมศักดิ์ ส่งไว', 'ยืนยันส่งมอบ · ปิดงาน']],
    },
    'SO-256911-0004': {
      pays: [{ n: 'งวดที่ 1 (50%)', amt: 588.5, st: 'paid', info: 'รับแล้ว 12 พ.ย. 2569 · โอนเงิน · TX-256911-0004' }, { n: 'งวดที่ 2 (50%)', amt: 588.5, st: 'paid', info: 'เก็บเงินสด 19 พ.ย. 2569 โดย สมศักดิ์ ส่งไว · TX-256911-0005 (รอนำส่ง)' }],
      dl: [{ p: 'P-003', q: 2, sent: 2, res: 1 }],
      rounds: [{ dn: 'DN-256911-0004', r: 'รอบที่ 1', date: '19 พ.ย. 2569', q: 2, st: 'ok' }, { dn: 'DN-256911-0005', r: 'ส่งชดเชย (CL-256911-0001)', date: 'นัดส่ง 22 พ.ย. 2569', q: 1, st: 'wait' }],
      docs: [{ no: 'QT-256911-0003', t: 'ใบเสนอราคา', date: '9 พ.ย. 2569', amt: 1177 }, { no: 'IV-256911-0004', t: 'ใบแจ้งหนี้ (งวดที่ 1)', date: '10 พ.ย. 2569', amt: 588.5 }, { no: 'TX-256911-0004', t: 'ใบเสร็จรับเงิน/ใบกำกับภาษี', date: '12 พ.ย. 2569', amt: 588.5, before: 550, vat: 38.5, tax: true, mail: 'ส่งแล้ว 13 พ.ย. · EMS EF123456815TH' }, { no: 'IV-256911-0005', t: 'ใบแจ้งหนี้ (งวดที่ 2)', date: '12 พ.ย. 2569', amt: 588.5 }, { no: 'DN-256911-0004', t: 'ใบส่งสินค้า รอบที่ 1', date: '19 พ.ย. 2569' }, { no: 'TX-256911-0005', t: 'ใบเสร็จรับเงิน/ใบกำกับภาษี', date: '19 พ.ย. 2569', amt: 588.5, before: 550, vat: 38.5, tax: true, mail: 'รอส่ง · ครบกำหนด 23 พ.ย. 2569' }],
      claims: [{ no: 'CL-256911-0001', p: 'P-003', q: 1, by: 'หน้างาน · สมศักดิ์ ส่งไว', date: '19 พ.ย. 2569', st: 'รอส่ง' }], claimUntil: '26 พ.ย. 2569', claimOpen: true,
      hist: [['19 พ.ย. 2569 16:40', 'สมศักดิ์ ส่งไว', 'ยืนยันส่งมอบ 2 แพ็ค · บันทึกเคลมชำรุด 1 แพ็ค (CL-256911-0001) · เก็บเงินสด 588.50'], ['20 พ.ย. 2569 09:10', 'สมชาย รักงาน', 'จัดสรร P-003 1 แพ็คให้งานส่งชดเชย']],
    },
    'SO-256911-0005': {
      pays: [{ n: 'ชำระเต็มจำนวน (100%)', amt: 385.2, st: 'void', info: 'ยกเลิกก่อนชำระ' }], dl: [{ p: 'P-004', q: 2, sent: 0, res: 0 }], rounds: [],
      docs: [{ no: 'QT-256911-0004', t: 'ใบเสนอราคา', date: '11 พ.ย. 2569', amt: 385.2 }, { no: 'IV-256911-0006', t: 'ใบแจ้งหนี้ (ยกเลิกแล้ว)', date: '12 พ.ย. 2569', amt: 385.2 }],
      claims: [], cancelNote: 'ลูกค้ายกเลิกก่อนชำระ (กรณี E1) · ยกเลิกเมื่อ 14 พ.ย. 2569 โดย สมหญิง ใจดี · อนุมัติโดย คุณเส',
      hist: [['14 พ.ย. 2569 11:00', 'สมหญิง ใจดี', 'ขอยกเลิกใบแจ้งหนี้ IV-256911-0006 (ลูกค้ายกเลิก)'], ['14 พ.ย. 2569 13:30', 'คุณเส', 'อนุมัติการยกเลิก']],
    },
  };
  const jobs: Job[] = [
    { id: 'J1', dn: 'DN-256911-0002', order: 'SO-256911-0001', cust: 'C-001', ship: 0, lines: [{ p: 'P-001', q: 2 }], type: 'ส่งยอดค้าง', round: 'รอบที่ 2 (รอบสุดท้าย)', collect: 535, inv: 'IV-256911-0002', st: 'todo', paidDone: false },
    { id: 'J2', dn: 'DN-256911-0005', order: 'SO-256911-0004', cust: 'C-001', ship: 1, lines: [{ p: 'P-003', q: 1 }], type: 'ส่งชดเชย', round: 'ส่งชดเชย CL-256911-0001', collect: 0, st: 'todo' },
  ];
  const cash: CashItem[] = [{ id: 1, emp: 'สมศักดิ์ ส่งไว', doc: 'TX-256911-0005', order: 'SO-256911-0004', cust: 'C-001', amt: 588.5, time: '19 พ.ย. 2569 16:40', old: true, st: 'pending' }];
  const cashHist: CashHandover[] = [{ date: '15 ต.ค. 2569 17:20', emp: 'สมศักดิ์ ส่งไว', n: 2, amt: 1284, recv: 1284, by: 'สมหญิง ใจดี', note: '' }];
  const notifs: Notification[] = [
    { id: 1, r: ['owner', 'sales'], ic: 'doc', t: 'ใบเสนอราคา QT-256910-0015 จะหมดอายุ 25 พ.ย. 2569', s: 'ร้านเครื่องเขียนตัวอย่าง (คุณมานี) · เช้านี้', to: '/orders/QT-256910-0015' },
    { id: 2, r: ['owner', 'wh'], ic: 'box', t: 'สินค้าต่ำกว่าจุดสั่งซื้อ: P-005 ยางลบดินสอ เหลือ 8 แพ็ค', s: 'จุดสั่งซื้อ 10 แพ็ค · 1 ชม.ที่แล้ว', to: '/products' },
    { id: 3, r: ['owner', 'sales'], ic: 'cash', t: 'ยอดค้างเก็บงวดที่ 2: SO-256911-0001 จำนวน 535.00 บาท', s: 'บริษัท ตัวอย่างการพิมพ์ จำกัด · เช้านี้', to: '/orders?tab=partial' },
    { id: 4, r: ['owner', 'wh'], ic: 'box', t: 'สินค้าต่ำกว่าจุดสั่งซื้อ: P-001 ปากกาลูกลื่นสีน้ำเงิน', s: 'ค้างส่ง 2 แพ็ค รอสินค้าเข้า · เมื่อวาน', to: '/products?low=1', read: true },
  ];
  return { customers, products, vendors, orders, details, jobs, cash, cashHist, notifs };
}
export type Db = ReturnType<typeof createSeed>;
```

## `src/data/reports.ts`

<sub>69 บรรทัด</sub>

```tsx
/**
 * ข้อมูลตัวอย่างสำหรับหน้ารายงาน (D-01…D-03)
 * - รายงานการขายรายเดือน/ปี
 * - รายงานสินค้าในสต็อก (ใช้ข้อมูลสินค้าปัจจุบันจาก seed โดยตรง)
 * - รายงานความเคลื่อนไหวสต็อก (Stock movement) รายเดือน
 * เมื่อมีหลังบ้านจริง ข้อมูลชุดนี้จะมาจาก View/รายงานในฐานข้อมูล (PostgreSQL)
 */

/** เดือนตามปฏิทิน (ใช้ร่วมกันในหน้ารายงาน) */
export const MONTH12 = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

export interface MonthRow { m: number; sales: number; orders: number }
/** ยอดขายรายเดือนแยกตามปี (พ.ศ.) — หน่วยยอดขาย: บาท (ไม่รวม VAT) */
export const SALES_BY_YEAR: Record<string, MonthRow[]> = {
  '2569': [
    { m: 0, sales: 35400, orders: 88 }, { m: 1, sales: 41800, orders: 104 }, { m: 2, sales: 39600, orders: 99 },
    { m: 3, sales: 44100, orders: 110 }, { m: 4, sales: 47900, orders: 121 }, { m: 5, sales: 32500, orders: 82 },
    { m: 6, sales: 36800, orders: 93 }, { m: 7, sales: 42300, orders: 106 }, { m: 8, sales: 40700, orders: 101 },
    { m: 9, sales: 44450, orders: 112 }, { m: 10, sales: 48265, orders: 121 }, { m: 11, sales: 0, orders: 0 },
  ],
  '2568': [
    { m: 0, sales: 31200, orders: 79 }, { m: 1, sales: 36500, orders: 90 }, { m: 2, sales: 37900, orders: 95 },
    { m: 3, sales: 39800, orders: 101 }, { m: 4, sales: 41200, orders: 106 }, { m: 5, sales: 33900, orders: 86 },
    { m: 6, sales: 34100, orders: 88 }, { m: 7, sales: 38800, orders: 97 }, { m: 8, sales: 39900, orders: 99 },
    { m: 9, sales: 41600, orders: 104 }, { m: 10, sales: 42100, orders: 108 }, { m: 11, sales: 38200, orders: 96 },
  ],
};
/** ปีที่เลือกได้ในรายงาน (ปีปัจจุบันของระบบคือ 2569 · เดือน ธ.ค. ยังไม่สิ้นงวด) */
export const REPORT_YEARS = ['2569', '2568'];

export type MoveType = 'รับเข้า' | 'จ่ายออก' | 'ส่งคืน' | 'ปรับปรุง' | 'ชำรุด';
export interface StockMove { date: string; doc: string; pid: string; type: MoveType; qty: number }

/** ยอดยกมาต้นเดือน (แพ็ค) ต่อสินค้า แยกตามเดือน 'พ.ศ.-เดือน' */
export const STOCK_OPENING: Record<string, Record<string, number>> = {
  '2569-11': { 'P-001': 2, 'P-002': 60, 'P-003': 28, 'P-004': 27, 'P-005': 14, 'P-006': 12 },
  '2569-10': { 'P-001': 6, 'P-002': 52, 'P-003': 20, 'P-004': 30, 'P-005': 18, 'P-006': 9 },
};

/** รายการเคลื่อนไหวสต็อก แยกตามเดือน · qty: + รับเข้า / − จ่ายออก,ชำรุด */
export const STOCK_MOVES: Record<string, StockMove[]> = {
  '2569-11': [
    { date: '2 พ.ย. 2569', doc: 'GR-256911-0001', pid: 'P-002', type: 'รับเข้า', qty: 10 },
    { date: '3 พ.ย. 2569', doc: 'GR-256911-0002', pid: 'P-003', type: 'รับเข้า', qty: 12 },
    { date: '5 พ.ย. 2569', doc: 'DN-256911-0003', pid: 'P-002', type: 'จ่ายออก', qty: -5 },
    { date: '6 พ.ย. 2569', doc: 'DN-256911-0001', pid: 'P-001', type: 'จ่ายออก', qty: -8 },
    { date: '8 พ.ย. 2569', doc: 'GR-256911-0003', pid: 'P-006', type: 'รับเข้า', qty: 6 },
    { date: '12 พ.ย. 2569', doc: 'DN-256911-0004', pid: 'P-003', type: 'จ่ายออก', qty: -2 },
    { date: '12 พ.ย. 2569', doc: 'ADJ-256911-0001', pid: 'P-005', type: 'ปรับปรุง', qty: -6 },
    { date: '18 พ.ย. 2569', doc: 'DN-256911-0005', pid: 'P-004', type: 'จ่ายออก', qty: -2 },
    { date: '19 พ.ย. 2569', doc: 'CL-256911-0001', pid: 'P-003', type: 'ชำรุด', qty: -1 },
    { date: '20 พ.ย. 2569', doc: 'GR-256911-0004', pid: 'P-004', type: 'รับเข้า', qty: 12 },
  ],
  '2569-10': [
    { date: '3 ต.ค. 2569', doc: 'GR-256910-0001', pid: 'P-003', type: 'รับเข้า', qty: 14 },
    { date: '7 ต.ค. 2569', doc: 'DN-256910-0010', pid: 'P-001', type: 'จ่ายออก', qty: -4 },
    { date: '11 ต.ค. 2569', doc: 'GR-256910-0002', pid: 'P-002', type: 'รับเข้า', qty: 12 },
    { date: '15 ต.ค. 2569', doc: 'DN-256910-0012', pid: 'P-002', type: 'จ่ายออก', qty: -4 },
    { date: '22 ต.ค. 2569', doc: 'DN-256910-0015', pid: 'P-004', type: 'จ่ายออก', qty: -3 },
    { date: '26 ต.ค. 2569', doc: 'ADJ-256910-0001', pid: 'P-005', type: 'ปรับปรุง', qty: 2 },
    { date: '28 ต.ค. 2569', doc: 'GR-256910-0003', pid: 'P-006', type: 'รับเข้า', qty: 5 },
  ],
};

/** คีย์เดือนที่มีข้อมูลเคลื่อนไหว (ใหม่สุดก่อน) + ป้ายชื่อเดือนสำหรับ dropdown */
export const MOVE_MONTHS: { key: string; label: string }[] = [
  { key: '2569-11', label: 'พฤศจิกายน 2569' },
  { key: '2569-10', label: 'ตุลาคม 2569' },
];
```

## `src/api/mockApi.ts`

<sub>210 บรรทัด</sub>

```tsx
/**
 * ชั้น API จำลอง (Mock API)
 * ------------------------------------------------------------------
 * ทุกฟังก์ชันในไฟล์นี้คือ "สัญญา" ระหว่างหน้าบ้านกับหลังบ้าน
 * ตอนนี้แก้ข้อมูลในหน่วยความจำ เมื่อทำหลังบ้านจริง (NestJS + PostgreSQL)
 * ให้เปลี่ยนเนื้อในเป็น fetch() ไปยัง endpoint ที่เขียนกำกับไว้ โดยไม่ต้องแก้หน้าจอ
 * กติกาที่ต้องย้ายไปทำที่หลังบ้าน (ห้ามเชื่อหน้าบ้าน): การออกเลขที่เอกสาร, VAT, ตัดสต็อก,
 * สิทธิ์ตามตำแหน่ง, การอนุมัติ และ Audit Log
 */
import { docNo, nowT, r2, TODAY } from '../lib/format';
import { C, commit, J, O, P, state, type PaymentDraft, type QuoteDraft } from '../store';
import type { DocRef, Order, OrderDetail } from '../types';
import { ROLES } from '../data/seed';

const me = () => ROLES[state.role].name;
const CH = { cash: 'เงินสด', transfer: 'โอนเงิน', cheque: 'เช็ค' } as const;
export const channelLabel = CH;

/** GET /api/orders/:id — รายละเอียดออเดอร์ (การชำระ จัดส่ง เอกสาร เคลม ประวัติ) */
export function getDetail(o: Order): OrderDetail {
  const d = state.db.details;
  if (d[o.id]) return d[o.id];
  const q = o.st === 'quote' || o.st === 'expired';
  return (d[o.id] = {
    pays: [], dl: o.lines.map((l) => ({ p: l.p, q: l.q, sent: 0, res: 0 })), rounds: [], claims: [],
    docs: [{ no: o.id, t: 'ใบเสนอราคา', date: o.date, amt: o.total }],
    hist: [[o.date + ' 10:00', 'สมหญิง ใจดี', 'สร้างใบเสนอราคา ' + o.id]],
    note: q ? (o.st === 'expired' ? `ใบเสนอราคาหมดอายุเมื่อ ${o.exp} ทำสำเนาเป็นใบเสนอราคาใหม่เพื่อเสนอราคาอีกครั้ง` : `ใช้ได้ถึง ${o.exp}`) : '',
  });
}

/* ---------------- ใบเสนอราคา (B-03) ---------------- */
export const priceFor = (cust: string, p: string, special: Record<string, Record<string, number>>) => special[cust]?.[p] ?? P(p).price;
export function calcQuote(q: QuoteDraft) {
  let gross = 0, ld = 0;
  const rows = q.lines.map((l) => {
    const g = (+l.q || 0) * (+l.price || 0);
    const d = l.dt === '%' ? (g * (+l.d || 0)) / 100 : +l.d || 0;
    gross += g; ld += d;
    return r2(g - d);
  });
  const sum = r2(gross - ld);
  const bill = r2(q.billT === '%' ? (sum * (+q.bill || 0)) / 100 : +q.bill || 0);
  const net = r2(sum - bill);
  let before: number, vat: number, total: number;
  if (q.vat === 'ex') { before = net; vat = r2(net * 0.07); total = r2(before + vat); }
  else { total = net; before = r2(net / 1.07); vat = r2(total - before); }
  const pct = gross ? ((ld + bill) / gross) * 100 : 0;
  const i1 = r2(total / 2);
  return { rows, gross, ld: r2(ld), sum, bill, before, vat, total, pct: r2(pct), i1, i2: r2(total - i1) };
}
/** POST /api/quotes/:no/confirm — ลูกค้ายืนยัน → สร้างออเดอร์และออกใบแจ้งหนี้ */
export function confirmQuote(q: QuoteDraft): string {
  const c = calcQuote(q);
  const id = docNo('SO', state.seq.SO++), iv = docNo('IV', state.seq.IV++);
  const lines = q.lines.map((l) => ({ p: l.p, q: +l.q, price: +l.price }));
  state.db.orders.unshift({ id, cust: q.cust, date: TODAY, lines, qty: lines.reduce((s, l) => s + l.q, 0), sent: 0, total: c.total, term: q.term, paid: 0, st: 'pending' });
  state.db.details[id] = {
    pays: q.term === '50/50'
      ? [{ n: 'งวดที่ 1 (50%)', amt: c.i1, st: 'due', info: 'ใบแจ้งหนี้ ' + iv }, { n: 'งวดที่ 2 (50%)', amt: c.i2, st: 'wait', info: 'เก็บพร้อมรอบส่งสุดท้าย' }]
      : [{ n: 'ชำระเต็มจำนวน (100%)', amt: c.total, st: 'due', info: 'ใบแจ้งหนี้ ' + iv }],
    dl: lines.map((l) => ({ p: l.p, q: l.q, sent: 0, res: 0 })), rounds: [], claims: [],
    docs: [{ no: q.no, t: `ใบเสนอราคา (${q.rev})`, date: TODAY, amt: c.total }, { no: iv, t: q.term === '50/50' ? 'ใบแจ้งหนี้ (งวดที่ 1)' : 'ใบแจ้งหนี้', date: TODAY, amt: q.term === '50/50' ? c.i1 : c.total }],
    note: lines.some((l) => l.q > P(l.p).avail) ? 'สต็อกไม่พอบางรายการ ระบบตั้งยอดค้างส่งไว้แล้ว' : 'ระบบจะจองสินค้าและปลดล็อกการจัดส่งเมื่อรับชำระ',
    hist: [[`${TODAY} ${nowT()}`, me(), `ลูกค้ายืนยันใบเสนอราคา ${q.no} · ออกใบแจ้งหนี้ ${iv}${c.pct > 10 ? ' · ส่วนลดอนุมัติอัตโนมัติ (เจ้าของ)' : ''}`]],
  };
  q.done = id;
  commit();
  return id;
}

/* ---------------- รับเงิน (B-06 / B-08) ---------------- */
export interface IssueDoc { t: string; no: string; before?: number; vat?: number; amt: number; desc: string }
/** GET /api/orders/:id/payments/preview — เอกสารที่จะออกเมื่อยืนยันรับเงิน */
export function previewPaymentDocs(m: PaymentDraft): IssueDoc[] {
  const o = O(m.oid)!, p = getDetail(o).pays[m.idx];
  const recv = Math.min(+m.recv || 0, p.amt);
  if (m.ch === 'cheque') return [];
  const tx = docNo('TX', state.seq.TX), rc = docNo('RC', state.seq.RC);
  if (o.id === 'SO-256911-0001' && m.idx === 1)
    return [
      { t: 'ใบกำกับภาษี', no: tx, before: 200, vat: 14, amt: 214, desc: 'สินค้ารอบที่ 2 (2 แพ็ค) ที่ยังไม่ได้ส่งมอบ' },
      { t: 'ใบเสร็จรับเงิน', no: rc, amt: recv, desc: 'รับชำระตามใบแจ้งหนี้ IV-256911-0002' },
    ];
  const before = r2(recv / 1.07);
  return [{ t: 'ใบเสร็จรับเงิน/ใบกำกับภาษี', no: tx, before, vat: r2(recv - before), amt: recv, desc: p.n }];
}
/** POST /api/orders/:id/payments — ยืนยันรับเงินและออกเอกสารภาษี (ย้อนกลับไม่ได้) */
export function confirmPayment(m: PaymentDraft): { docs: string[]; unlocked: boolean } {
  const o = O(m.oid)!, d = getDetail(o), docs = previewPaymentDocs(m), recv = +m.recv, p = d.pays[m.idx];
  docs.forEach((x) => {
    if (x.no.startsWith('TX')) state.seq.TX++; else state.seq.RC++;
    const ref: DocRef = { no: x.no, t: x.t, date: TODAY, amt: x.amt, before: x.before, vat: x.vat, tax: x.before != null };
    if (ref.tax) ref.mail = 'รอส่ง · ครบกำหนด 24 พ.ย. 2569';
    d.docs.push(ref);
  });
  if (recv >= p.amt) { p.st = 'paid'; p.info = `รับแล้ว ${TODAY} · ${CH[m.ch]} · ${docs.map((x) => x.no).join(', ')}`; }
  else { p.st = 'partial'; p.info = `รับแล้ว ${recv.toFixed(2)} · ค้าง ${(p.amt - recv).toFixed(2)}`; }
  if (recv > p.amt) d.over = r2((d.over || 0) + recv - p.amt);
  o.paid = r2(o.paid + Math.min(recv, p.amt));
  let unlocked = false;
  if (o.st === 'pending' && d.pays[0].st === 'paid') {
    o.st = 'ready'; unlocked = true;
    d.dl.forEach((l) => (l.res = Math.min(l.q, P(l.p).avail)));
    d.note = 'ปลดล็อกการจัดส่งแล้ว · สินค้าเข้าคิวจัดเตรียม (C-08)';
  }
  d.hist.push([`${TODAY} ${nowT()}`, me(), `ยืนยันรับเงิน ${p.n} (${CH[m.ch]} ${recv.toFixed(2)}) · ออก ${docs.map((x) => x.no).join(', ')}`]);
  commit();
  return { docs: docs.map((x) => x.no), unlocked };
}
/** POST /api/orders/:id/payments (channel=cheque) — สถานะ "รอผ่านบัญชี" ยังไม่ปลดล็อก (OI-10) */
export function recordCheque(m: PaymentDraft) {
  const d = getDetail(O(m.oid)!), p = d.pays[m.idx];
  p.st = 'cheque';
  p.info = `${m.bank} เลขที่ ${m.chqNo} · ลงวันที่ ${m.chqDate.split('-').reverse().join('/')} · รอผ่านบัญชี (ยังไม่ปลดล็อก)`;
  d.hist.push([`${TODAY} ${nowT()}`, me(), `บันทึกรับเช็คเลขที่ ${m.chqNo} รอผ่านบัญชี`]);
  commit();
}

/* ---------------- ยกเลิก / ใบลดหนี้ (B-07) ---------------- */
export type CancelAction = 'reissue' | 'cn' | 'void';
/** POST /api/approvals (เจ้าของทำรายการเอง = อนุมัติอัตโนมัติ) */
export function requestCancel(oid: string, docNoRef: string, act: CancelAction, reason: string, correct: number): string {
  const d = getDetail(O(oid)!), x = d.docs.find((y) => y.no === docNoRef)!;
  const label = { reissue: 'ยกเลิกและออกใบใหม่', cn: 'ออกใบลดหนี้', void: 'ยกเลิกเอกสาร' }[act];
  let msg: string;
  if (state.role === 'owner') {
    if (act === 'cn') {
      const diff = r2(x.before! - correct), no = docNo('CN', state.seq.CN++);
      d.docs.push({ no, t: `ใบลดหนี้ (อ้างอิง ${x.no})`, date: TODAY, amt: r2(diff * 1.07), before: diff, vat: r2(diff * 0.07), tax: true, mail: 'รอส่ง · ครบกำหนด 24 พ.ย. 2569' });
      msg = `อนุมัติอัตโนมัติ · ออกใบลดหนี้ ${no} แล้ว`;
    } else { x.t += ' — ยกเลิกแล้ว'; msg = `อนุมัติอัตโนมัติ · ${label} ${x.no} แล้ว`; }
  } else msg = `ส่งคำขอ "${label} ${x.no}" ไปที่รายการรออนุมัติ (E-02) แล้ว`;
  d.hist.push([`${TODAY} ${nowT()}`, me(), `${state.role === 'owner' ? '' : 'ขอ'}${label} ${x.no} · เหตุผล: ${reason}`]);
  commit();
  return msg;
}

/* ---------------- กระทบยอดเงินสด (B-12) ---------------- */
/** POST /api/cash-handovers */
export function reconcileCash(emp: string, sum: number, recv: number, note: string) {
  const items = state.db.cash.filter((c) => c.st === 'pending' && c.emp === emp);
  items.forEach((c) => (c.st = 'done'));
  state.db.cashHist.push({ date: `${TODAY} ${nowT()}`, emp, n: items.length, amt: sum, recv, by: me(), note });
  commit();
}

/* ---------------- รับสินค้า (C-03) ---------------- */
export interface ReceiveLine { p: string; q: string; dmg: string; cost: string }
/** POST /api/goods-receipts — เพิ่มสต็อกคลังหลัก / คลังชำรุด และคำนวณต้นทุนเฉลี่ยใหม่ */
export function receiveGoods(lines: ReceiveLine[]) {
  lines.forEach((l) => {
    const p = P(l.p), g = +l.q - +l.dmg;
    p.onhand += g; p.avail += g; p.dmg += +l.dmg;
  });
  const no = docNo('GR', state.seq.GR++);
  commit();
  return { no, back: lines.some((l) => l.p === 'P-001') };
}

/* ---------------- ฝ่ายจัดส่ง (D-01 ถึง D-03) ---------------- */
/** POST /api/jobs/:id/collect — เก็บเงินงวดที่ 2 หน้างาน */
export function collectPayment(jobId: string, ch: keyof typeof CH, recv: number): string {
  const j = J(jobId);
  j.paidDone = true;
  const doc = ch === 'cheque' ? 'cheque' : docNo('RC', state.seq.RC++);
  if (ch === 'cash') state.db.cash.push({ id: Date.now(), emp: 'สมศักดิ์ ส่งไว', doc, order: j.order, cust: j.cust, amt: j.collect, time: `${TODAY} ${nowT()}`, old: false, st: 'pending' });
  const o = O(j.order)!, od = getDetail(o), p = od.pays[1];
  if (p && ch !== 'cheque') { p.st = 'paid'; p.info = `เก็บ${CH[ch]} ${TODAY} โดย สมศักดิ์ ส่งไว · ${doc}`; o.paid = o.total; }
  od.hist.push([`${TODAY} ${nowT()}`, 'สมศักดิ์ ส่งไว', `บันทึกรับเงินงวดที่ 2 (${CH[ch]} ${recv.toFixed(2)})`]);
  commit();
  return doc;
}
/** POST /api/jobs/:id/deliver — ยืนยันส่งมอบ (ออกใบกำกับภาษีทันที ย้อนกลับไม่ได้) */
export function confirmDelivery(jobId: string, qty: number, receiver: string, time: string): string {
  const j = J(jobId), o = O(j.order)!, od = getDetail(o);
  j.st = 'done';
  let doc = '-';
  const r = od.rounds.find((x) => x.dn === j.dn);
  if (r) { r.st = 'ok'; r.date = TODAY; }
  if (j.collect) {
    doc = docNo('TX', state.seq.TX++);
    od.docs.push({ no: doc, t: 'ใบกำกับภาษี (ส่งมอบรอบที่ 2)', date: TODAY, amt: 214, before: 200, vat: 14, tax: true, mail: 'รอส่ง · ครบกำหนด 24 พ.ย. 2569' });
    o.sent += qty; od.dl[0].sent += qty; if (r) r.q = qty;
    if (o.sent >= o.qty && o.paid >= o.total) { o.st = 'closed'; od.note = ''; }
  } else {
    if (od.claims[0]) od.claims[0].st = 'ส่งแล้ว';
    od.dl[0].res = 0; o.st = 'closed';
  }
  od.hist.push([`${TODAY} ${time}`, 'สมศักดิ์ ส่งไว', `ยืนยันส่งมอบ ${j.dn} · ${qty} แพ็ค · ผู้รับ ${receiver}${doc !== '-' ? ' · ออก ' + doc : ''}`]);
  commit();
  return doc;
}
/** POST /api/jobs/:id/fail — ส่งไม่สำเร็จ สินค้ากลับคลังและยังจองไว้ให้ลูกค้าเดิม (C-09) */
export function failDelivery(jobId: string, reason: string) {
  const j = J(jobId), od = getDetail(O(j.order)!);
  j.st = 'fail'; j.failReason = reason;
  const r = od.rounds.find((x) => x.dn === j.dn);
  if (r) { r.st = 'fail'; r.date = `${TODAY} · ${reason}`; }
  od.hist.push([`${TODAY} ${nowT()}`, 'สมศักดิ์ ส่งไว', `ส่งไม่สำเร็จ ${j.dn} · ${reason}`]);
  commit();
}
/** ใช้ใน Mockup เท่านั้น */
export function resetJobs() {
  state.db.jobs.forEach((j) => { j.st = 'todo'; if (j.collect) j.paidDone = false; });
  state.db.cash = state.db.cash.filter((c) => c.id === 1);
  state.jobsEmpty = false;
  commit();
}
export const customerName = (id: string) => C(id).name;
```

## `src/lib/screens.ts`

<sub>77 บรรทัด</sub>

```tsx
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
```

## `src/lib/format.ts`

<sub>39 บรรทัด</sub>

```tsx
/** รูปแบบการแสดงข้อมูลตามข้อ 8.5 */
export const r2 = (n: number) => Math.round((+n + Number.EPSILON) * 100) / 100;
/** จำนวนเงิน: คั่นหลักพัน ทศนิยม 2 ตำแหน่ง เช่น 1,070.00 */
export const fmt = (n: number | undefined) =>
  Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fi = (n: number) => Number(n || 0).toLocaleString('en-US');
export const pad = (n: number) => String(n).padStart(4, '0');
export const TODAY = '22 พ.ย. 2569';
export const nowT = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
/** เลขที่เอกสาร: รหัสนำหน้า-ปปดด(พ.ศ.)-ลำดับ 4 หลัก เช่น TX-256911-0001 */
export const docNo = (prefix: string, seq: number) => `${prefix}-256911-${pad(seq)}`;

/** ยอดเงินเป็นตัวอักษรไทย เช่น 1,070.00 → หนึ่งพันเจ็ดสิบบาทถ้วน */
export function bahtText(num: number): string {
  num = r2(num);
  const baht = Math.floor(num);
  const sat = Math.round((num - baht) * 100);
  const D = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const PS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];
  const read = (n: number): string => {
    if (n === 0) return '';
    if (n >= 1e6) return read(Math.floor(n / 1e6)) + 'ล้าน' + read(n % 1e6);
    const s = String(n);
    let o = '';
    for (let i = 0; i < s.length; i++) {
      const d = +s[i], p = s.length - i - 1;
      if (!d) continue;
      if (p === 1 && d === 1) o += 'สิบ';
      else if (p === 1 && d === 2) o += 'ยี่สิบ';
      else if (p === 0 && d === 1 && s.length > 1) o += 'เอ็ด';
      else o += D[d] + PS[p];
    }
    return o;
  };
  return (baht ? read(baht) : 'ศูนย์') + 'บาท' + (sat ? read(sat) + 'สตางค์' : 'ถ้วน');
}
```

## `src/lib/excel.ts`

<sub>42 บรรทัด</sub>

```tsx
/**
 * ตัวช่วยส่งออกรายงานเป็นไฟล์ Excel (.xlsx) จริง ด้วย SheetJS
 * ใช้ร่วมกันทุกหน้ารายงาน (D-01…D-03)
 */
import * as XLSX from 'xlsx';

export interface SheetCol { key: string; label: string; width?: number }
export interface SheetDef {
  name: string;              // ชื่อแท็บชีท (ตัดให้ ≤ 31 ตัวอักษรอัตโนมัติ)
  cols: SheetCol[];
  rows: Record<string, unknown>[];
  title?: string;            // หัวรายงานแถวบนสุด (merge ข้ามคอลัมน์)
  meta?: string[];           // บรรทัดคำอธิบายใต้หัว เช่น ช่วงเวลา/หน่วย
}

/** สร้างและดาวน์โหลดไฟล์ .xlsx (รองรับหลายชีท) */
export function exportXlsx(filename: string, sheets: SheetDef[]) {
  const wb = XLSX.utils.book_new();
  for (const sh of sheets) {
    const head = sh.cols.map((c) => c.label);
    const body = sh.rows.map((r) => sh.cols.map((c) => r[c.key] ?? ''));

    const aoa: unknown[][] = [];
    const titleRows = (sh.title ? 1 : 0) + (sh.meta?.length ?? 0);
    if (sh.title) aoa.push([sh.title]);
    sh.meta?.forEach((m) => aoa.push([m]));
    if (titleRows) aoa.push([]); // เว้นบรรทัด
    aoa.push(head, ...body);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = sh.cols.map((c) => ({ wch: c.width ?? Math.max(10, c.label.length + 2) }));
    // รวมเซลล์หัวเรื่อง/คำอธิบายข้ามทุกคอลัมน์
    const merges: XLSX.Range[] = [];
    let line = 0;
    if (sh.title) merges.push({ s: { r: line, c: 0 }, e: { r: line, c: sh.cols.length - 1 } }), line++;
    sh.meta?.forEach(() => { merges.push({ s: { r: line, c: 0 }, e: { r: line, c: sh.cols.length - 1 } }); line++; });
    if (merges.length) ws['!merges'] = merges;

    XLSX.utils.book_append_sheet(wb, ws, sh.name.slice(0, 31));
  }
  XLSX.writeFile(wb, filename);
}
```

## `src/layouts/AppShell.tsx`

<sub>103 บรรทัด</sub>

```tsx
/** A-04 โครงหน้าหลัก: เมนูด้านข้างตามตำแหน่ง + แถบด้านบน + แผงแจ้งเตือน (A-06) */
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ROLES } from '../data/seed';
import { allowed, codeFromPath, MENU, PARENT, SCREENS, IMPLEMENTED } from '../lib/screens';
import { commit, state, toast, useApp } from '../store';
import { Denied, Soon } from '../pages/Placeholders';

export function useNotifs() {
  const s = useApp();
  return s.db.notifs.filter((n) => n.r.includes(s.role)).map((n) => ({ ...n, read: n.read || !!s.readN[n.id] }));
}

function NotifPanel() {
  const nav = useNavigate();
  const ns = useNotifs();
  const close = () => { state.notifOpen = false; commit(); };
  return (
    <div className="np" role="dialog" aria-label="แจ้งเตือน">
      <div className="card-h"><span className="code">A-06</span><h3>แจ้งเตือน</h3>
        <div className="r">
          <button className="btn sm ghost" onClick={() => { ns.forEach((n) => (state.readN[n.id] = true)); commit(); }}>อ่านทั้งหมดแล้ว</button>
          <button className="icon-btn" aria-label="ปิด" onClick={close}><Icon n="x" /></button>
        </div>
      </div>
      <div style={{ overflow: 'auto' }}>
        {ns.length === 0 && <div className="empty">ไม่มีแจ้งเตือน</div>}
        {ns.map((n) => (
          <div key={n.id} className={`np-i ${n.read ? '' : 'unread'}`} onClick={() => { state.readN[n.id] = true; state.notifOpen = false; commit(); nav(n.to); }}>
            <div className="ic"><Icon n={n.ic} /></div>
            <div className="sp"><div className="tt">{n.t}</div><div className="hint">{n.s}</div></div>
            {!n.read && <span className="ud" />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AppShell() {
  const s = useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const [userMenu, setUserMenu] = useState(false);
  const code = codeFromPath(loc.pathname);
  const active = PARENT[code] ?? code;
  const r = ROLES[s.role];
  const unread = useNotifs().filter((n) => !n.read).length;
  const menu = s.role === 'driver' ? [] : MENU[s.role];

  let page = <Outlet />;
  if (!allowed(code, s.role)) page = <Denied code={code} />;
  else if (!IMPLEMENTED.has(code)) page = <Soon code={code} />;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><div className="logo">ทม</div><div><b>ระบบบริหารคลังและงานขาย</b><small>โรงงานทรัพย์มั่งคั่ง</small></div></div>
        <nav className="nav" aria-label="เมนูหลัก">
          {menu.map((it, i) => 'sec' in it
            ? (it.sec ? <div key={i} className="sec">{it.sec}</div> : <div key={i} className="div" />)
            : (
              <a key={it.code} className={active === it.code ? 'on' : ''} title={`${it.code} ${SCREENS[it.code].t}`}
                onClick={() => { state.notifOpen = false; commit(); nav(SCREENS[it.code].path!); }}>
                <Icon n={it.icon} /><span>{it.label}</span>
                {it.badge ? <span className="nb">{it.badge}</span> : !IMPLEMENTED.has(it.code) && <span className="soon" title="รอบถัดไป" />}
              </a>
            ))}
        </nav>
        <div className="side-foot">
          <div className="sf-ic"><Icon n="book" s={24} /></div>
          <b>คู่มือการใช้งาน</b>
          ขั้นตอนการใช้งานทุกตำแหน่ง (ข้อ 9.2)
          <button className="btn sm block" onClick={() => toast('เปิดคู่มือการใช้งาน (ข้อ 9.2)')}>เปิดคู่มือ <Icon n="chevR" s={14} /></button>
          <div className="mt8" style={{ fontSize: 11 }}>เวอร์ชัน 0.2.0 · React Mockup</div>
        </div>
      </aside>
      <div className="main">
        <header className="top">
          <div style={{ paddingLeft: 12, fontSize: 15, fontWeight: 600, color: 'var(--on-ink)' }}>สวัสดี, {r.name}</div>
          <span className="sp" />
          <div className="chip-dark" title="วันที่ของระบบ"><Icon n="clock" s={16} />อา. 22 พ.ย. 2569</div>
          <button className="icon-btn" aria-label="แจ้งเตือน" onClick={() => { state.notifOpen = !state.notifOpen; commit(); }}>
            <Icon n="bell" s={20} />{unread > 0 && <span className="dot">{unread}</span>}
          </button>
          <div className="um">
            <button className="user" onClick={() => setUserMenu(!userMenu)}>
              <span className="avatar">{r.av}</span><span><b>{r.name}</b><small>{r.title}</small></span><Icon n="chevD" s={16} />
            </button>
            {userMenu && (
              <div className="menu-pop">
                <a onClick={() => { setUserMenu(false); state.device = 'desktop'; commit(); nav('/login'); }}><Icon n="logout" s={16} />ออกจากระบบ</a>
              </div>
            )}
          </div>
        </header>
        <main className="content" id="content">{page}</main>
      </div>
      {s.notifOpen && <NotifPanel />}
    </div>
  );
}
```

## `src/components/Icon.tsx`

<sub>46 บรรทัด</sub>

```tsx
/** ไอคอนเส้น (SVG) ใช้ร่วมกันทั้งระบบ */
const PATHS: Record<string, string> = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
  doc: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6c2 .7 3.1 2.5 3.5 5.4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6.5 8-6.5s7 2.5 8 6.5"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  inbox: '<path d="M3 13h5l1.5 3h5l1.5-3h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
  store: '<path d="M4 4h16l1 5H3z"/><path d="M5 9v11h14V9M10 20v-6h4v6"/>',
  shuffle: '<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
  alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  truck: '<path d="M2 6h12v10H2zM14 9h4.5l3.5 3.5V16h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-8M3 20h18"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.8 2.8L16.2 9"/>',
  tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>', chevR: '<path d="m9 18 6-6-6-6"/>', chevD: '<path d="m6 9 6 6 6-6"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  printer: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0"/><path d="M3 3l18 18"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
};
export function Icon({ n, s = 18 }: { n: string; s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PATHS[n] ?? '' }} />
  );
}
```

## `src/components/ui.tsx`

<sub>80 บรรทัด</sub>

```tsx
/** ชิ้นส่วนหน้าจอพื้นฐาน (Design system ตามข้อ 8) */
import type { ReactNode } from 'react';
import type { OrderStatus, PayState } from '../types';
import { Icon } from './Icon';
import { Sparkline } from './Charts';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  quote: 'ใบเสนอราคา', expired: 'ใบเสนอราคาหมดอายุ', pending: 'รอชำระเงิน', ready: 'พร้อมส่ง',
  partial: 'ส่งบางส่วน', comp: 'รอส่งชดเชย', closed: 'ปิดงาน', cancel: 'ยกเลิก',
};
/** ป้ายสถานะออเดอร์ (ข้อ 8.2) — มีข้อความกำกับทุกครั้ง ไม่ใช้สีอย่างเดียว */
export const StatusBadge = ({ st }: { st: OrderStatus }) => <span className={`badge s-${st}`}>{STATUS_LABEL[st]}</span>;
export const Badge = ({ k, children }: { k: string; children: ReactNode }) => <span className={`badge ${k}`}>{children}</span>;
export function PayBadge({ st }: { st: PayState }) {
  const m: Record<PayState, [string, string]> = {
    paid: ['b-ok', 'รับแล้ว'], due: ['b-warn', 'รอชำระ'], wait: ['b-gray', 'ยังไม่ถึงกำหนด'],
    cheque: ['b-info', 'เช็ครอผ่านบัญชี'], partial: ['b-warn', 'รับบางส่วน'], void: ['s-cancel', 'ยกเลิก'],
  };
  return <Badge k={m[st][0]}>{m[st][1]}</Badge>;
}
export function Alert({ k, children, icon }: { k: 'warn' | 'err' | 'ok' | 'info'; children: ReactNode; icon?: string }) {
  const def = { warn: 'alert', err: 'alert', ok: 'check', info: 'info' }[k];
  return <div className={`alert a-${k}`} role={k === 'err' ? 'alert' : undefined}><Icon n={icon ?? def} /><div className="sp">{children}</div></div>;
}
/** หัวหน้า: รหัสหน้าจอ + ชื่อ + ปุ่มด้านขวา */
export function PageHeader({ code, title, sub, actions, crumb }: { code: string; title: ReactNode; sub?: ReactNode; actions?: ReactNode; crumb?: ReactNode }) {
  return (
    <div className="ph">
      <div>
        {crumb && <div className="crumb">{crumb}</div>}
        <h1><span className="code">{code}</span>{title}</h1>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {actions && <div className="act">{actions}</div>}
    </div>
  );
}
/** การ์ดตัวเลข: dark = การ์ดเด่นพื้นดำ, spark = เส้นแนวโน้มเล็กมุมขวา */
export function Kpi({ label, value, sub, icon, onClick, dark, spark }: { label: string; value: ReactNode; sub: ReactNode; icon?: string; onClick?: () => void; dark?: boolean; spark?: number[] }) {
  return (
    <button className={`kpi ${dark ? 'dark' : ''}`} onClick={onClick} type="button">
      {icon && <div className="k-ic"><Icon n={icon} s={20} /></div>}
      <div className="k-l">{label}</div>
      <div className="k-v">{value}</div>
      <div className="k-s">{sub}</div>
      {spark && <Sparkline data={spark} dark={dark} />}
    </button>
  );
}
export function Card({ title, right, children, body = true, className = '' }: { title?: ReactNode; right?: ReactNode; children: ReactNode; body?: boolean; className?: string }) {
  return (
    <div className={`card ${className}`}>
      {title && <div className="card-h"><h3>{title}</h3>{right && <div className="r">{right}</div>}</div>}
      {body ? <div className="card-b">{children}</div> : children}
    </div>
  );
}
export function Seg<T extends string>({ value, options, onChange, disabled }: { value: T; options: [T, string][]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} disabled={disabled} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}
export function RadioCard({ on, title, sub, onClick, disabled }: { on: boolean; title: ReactNode; sub?: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className={`rc ${on ? 'on' : ''} ${disabled ? 'dis' : ''}`} disabled={disabled} onClick={onClick} role="radio" aria-checked={on}>
      <span className="rd" /><span><b>{title}</b>{sub && <small>{sub}</small>}</span>
    </button>
  );
}
export function Empty({ icon, title, children, tone }: { icon: string; title: string; children?: ReactNode; tone?: 'err' | 'warn' }) {
  const style = tone === 'err' ? { background: 'var(--err-bg)', color: 'var(--err)' } : tone === 'warn' ? { background: 'var(--warn-bg)', color: 'var(--warn)' } : undefined;
  return <div className="empty"><div className="ill" style={style}><Icon n={icon} s={34} /></div><h3>{title}</h3>{children}</div>;
}
export function Field({ label, req, children, hint, style }: { label: ReactNode; req?: boolean; children: ReactNode; hint?: ReactNode; style?: React.CSSProperties }) {
  return <div className="f" style={style}><label className={req ? 'req' : ''}>{label}</label>{children}{hint && <div className="hint">{hint}</div>}</div>;
}
```

## `src/components/MockBar.tsx`

<sub>67 บรรทัด</sub>

```tsx
/** แถบเครื่องมือ Mockup (ไม่อยู่ในระบบจริง): สลับตำแหน่งผู้ใช้ และเลือกหน้าจอ */
import { useLocation, useNavigate } from 'react-router-dom';
import { ROLES } from '../data/seed';
import { codeFromPath, GROUPS, SCREENS } from '../lib/screens';
import { commit, setRole, state, useApp, type ModalState } from '../store';
import type { Role } from '../types';
import { newPaymentDraft } from '../modals/PaymentModals';

const ROLE_PILLS: Role[] = ['owner', 'sales', 'wh'];
const MODAL_CODE: Record<string, string> = { b06: 'B-06', b08: 'B-08', product: 'C-01', pdpa: 'A-01' };

/** หน้าที่เปิดเป็น Modal หรือมีพารามิเตอร์ ต้องรู้ว่าจะไปหน้าไหนก่อน */
const JUMP: Record<string, { to: string; modal?: () => ModalState }> = {
  'B-05': { to: '/orders/SO-256911-0001' },
  'B-06': { to: '/orders/SO-256911-0001', modal: () => ({ type: 'b06', draft: newPaymentDraft('SO-256911-0001', 1) }) },
  'B-08': { to: '/orders/SO-256911-0002', modal: () => ({ type: 'b08', draft: { ...newPaymentDraft('SO-256911-0002', 0), ch: 'transfer', slip: true } }) },
  'B-09': { to: '/docs/TX-256911-0001' },
};

export function useJump() {
  const nav = useNavigate();
  return (code: string) => {
    const sc = SCREENS[code];
    state.modal = null; state.notifOpen = false;
    if (!sc.auth && !sc.r.includes(state.role)) state.role = sc.r[0];
    const j = JUMP[code];
    nav(j ? j.to : sc.path!);
    if (j?.modal) state.modal = j.modal();
    commit();
  };
}

export function MockBar() {
  const s = useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const jump = useJump();
  const code = s.modal ? MODAL_CODE[s.modal.type] ?? codeFromPath(loc.pathname) : codeFromPath(loc.pathname);
  const sc = SCREENS[code];

  const changeRole = (r: Role) => {
    state.modal = null;
    setRole(r);
    if (sc.auth || !sc.r.includes(r)) nav('/dashboard');
  };

  return (
    <div id="mk">
      <span className="tag">MOCKUP</span>
      <div className="grp"><span>ตำแหน่ง</span>
        {ROLE_PILLS.map((r) => (
          <button key={r} className={`pill ${s.role === r && !sc.auth ? 'on' : ''}`} onClick={() => changeRole(r)}>{ROLES[r].short}</button>
        ))}
      </div>
      <div className="grp"><span>ไปหน้า</span>
        <select value={code} onChange={(e) => jump(e.target.value)} aria-label="เลือกหน้าจอ">
          {Object.entries(GROUPS).map(([g, label]) => {
            const codes = Object.keys(SCREENS).filter((k) => k[0] === g);
            if (!codes.length) return null;
            return <optgroup key={g} label={label}>{codes.map((k) => <option key={k} value={k}>{k} {SCREENS[k].t}</option>)}</optgroup>;
          })}
        </select>
      </div>
      <div className="cur"><b>{code}</b>{sc.t}</div>
    </div>
  );
}
```

## `src/components/Modal.tsx`

<sub>22 บรรทัด</sub>

```tsx
import { useEffect, type ReactNode } from 'react';
import { closeModal } from '../store';
import { Icon } from './Icon';

/** กรอบหน้าต่าง Modal — ปิดได้ด้วยปุ่ม X, Esc หรือคลิกพื้นหลัง */
export function Modal({ code, title, size = '', children, footer }: { code: string; title: ReactNode; size?: '' | 'sm' | 'lg'; children: ReactNode; footer: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && closeModal();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);
  return (
    <div className="ov" onMouseDown={(e) => e.target === e.currentTarget && closeModal()}>
      <div className={`modal ${size}`} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : code}>
        <div className="m-h"><span className="code">{code}</span><h2>{title}</h2><span className="sp" />
          <button className="icon-btn" aria-label="ปิด" onClick={closeModal}><Icon n="x" /></button></div>
        <div className="m-b">{children}</div>
        <div className="m-f">{footer}</div>
      </div>
    </div>
  );
}
```

## `src/components/Charts.tsx`

<sub>102 บรรทัด</sub>

```tsx
/** กราฟแบบ SVG (ไม่ใช้ไลบรารี): เส้นแนวโน้มเล็ก, กราฟพื้นที่แบบมี tooltip, กราฟโดนัท */
import { useId, useState } from 'react';
import { fmt } from '../lib/format';

/** เส้นโค้งผ่านทุกจุด (Catmull-Rom → Bezier) */
function smooth(pts: [number, number][]) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function Sparkline({ data, dark }: { data: number[]; dark?: boolean }) {
  const id = useId().replace(/:/g, '');
  const W = 92, H = 46, mn = Math.min(...data), mx = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 4 - ((v - mn) / (mx - mn || 1)) * (H - 10)] as [number, number]);
  const line = smooth(pts);
  return (
    <svg className="k-spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#F97316" stopOpacity={dark ? 0.55 : 0.35} /><stop offset="1" stopColor="#F97316" stopOpacity="0" />
      </linearGradient></defs>
      <path d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={dark ? '#FBBF24' : '#F97316'} strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}

/** กราฟพื้นที่ + จุดและ tooltip ตามตำแหน่งเมาส์ (ข้อมูลรายเดือน) */
export function AreaChart({ labels, data, unit = 'บาท', label, money = true }: { labels: string[]; data: number[]; unit?: string; label: string; money?: boolean }) {
  const id = useId().replace(/:/g, '');
  const [hover, setHover] = useState(data.length - 1);
  const W = 720, H = 250, pl = 46, pr = 14, pt = 18, pb = 30;
  const mx = Math.max(...data);
  const p10 = Math.pow(10, Math.floor(Math.log10(mx)));
  const max = (Math.ceil((mx / p10) * 2) / 2) * p10;
  const x = (i: number) => pl + (i / (data.length - 1)) * (W - pl - pr);
  const y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
  const pts = data.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = smooth(pts);
  const show = (v: number) => (money ? fmt(v) : v.toLocaleString('en-US'));
  const tick = (v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v));
  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - pl) / (W - pl - pr)) * (data.length - 1)))));
  };
  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={label} onMouseMove={onMove} style={{ display: 'block', cursor: 'crosshair' }}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FB923C" stopOpacity=".35" /><stop offset="1" stopColor="#FB923C" stopOpacity="0" />
        </linearGradient></defs>
        {[0, 1, 2, 3, 4].map((i) => {
          const v = (max * i) / 4, yy = y(v);
          return <g key={i}><line x1={pl} x2={W - pr} y1={yy} y2={yy} stroke="#EFEFEF" /><text x={pl - 8} y={yy + 4} textAnchor="end" fontSize={11} fill="#8A8A8A">{tick(v)}</text></g>;
        })}
        {labels.map((l, i) => <text key={l} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill={i === hover ? '#111' : '#8A8A8A'} fontWeight={i === hover ? 700 : 400}>{l}</text>)}
        <path d={`${line} L${x(data.length - 1)},${H - pb} L${pl},${H - pb} Z`} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke="#F59E0B" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={pts[hover][0]} x2={pts[hover][0]} y1={pts[hover][1]} y2={H - pb} stroke="#F97316" strokeDasharray="4 4" />
        <circle cx={pts[hover][0]} cy={pts[hover][1]} r={6} fill="#F97316" stroke="#fff" strokeWidth={3} />
        {data.map((v, i) => <title key={i}>{`${labels[i]}: ${show(v)} ${unit}`}</title>)}
      </svg>
      <div className="chart-tip" style={{ left: `${(pts[hover][0] / W) * 100}%`, top: `${(pts[hover][1] / H) * 100}%`, transform: `translate(${hover > data.length * 0.75 ? '-100%' : hover < data.length * 0.25 ? '0' : '-50%'},-130%)` }}>{labels[hover]} · {show(data[hover])} {unit}</div>
    </div>
  );
}

export interface Slice { label: string; value: number; color: string }
/** กราฟโดนัท + ข้อความกลาง + คำอธิบายสีด้านข้าง */
export function Donut({ slices, center, sub, unit }: { slices: Slice[]; center: string; sub: string; unit: string }) {
  const total = slices.reduce((a, s) => a + s.value, 0);
  const R = 70, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 190 190" width="160" height="160" role="img" aria-label={`${sub}: ${slices.map((s) => `${s.label} ${s.value} ${unit}`).join(', ')}`}>
        <g transform="rotate(-90 95 95)">
          {slices.map((s) => {
            const len = (s.value / total) * C;
            const el = <circle key={s.label} cx={95} cy={95} r={R} fill="none" stroke={s.color} strokeWidth={30} strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-acc}><title>{`${s.label}: ${s.value} ${unit}`}</title></circle>;
            acc += len;
            return el;
          })}
        </g>
        <text x={95} y={95} textAnchor="middle" fontSize={24} fontWeight={800} fill="#111">{center}</text>
        <text x={95} y={115} textAnchor="middle" fontSize={11.5} fill="#737373">{sub}</text>
      </svg>
      <div className="legend-list">
        {slices.map((s) => (
          <div key={s.label}><i style={{ background: s.color }} /><span title={s.label}>{s.label}</span><b className="num">{Math.round((s.value / total) * 100)}%</b></div>
        ))}
      </div>
    </div>
  );
}
```

## `src/modals/ModalHost.tsx`

<sub>50 บรรทัด</sub>

```tsx
/** แสดง Modal ตาม state.modal (ฉบับย่อ): รับเงิน B-06/B-08, ฟอร์มสินค้า C-01, PDPA */
import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { Field, Seg } from '../components/ui';
import { fmt } from '../lib/format';
import { closeModal, P, toast, useApp } from '../store';
import { PaymentModal, TaxConfirmModal } from './PaymentModals';

/** C-01 ฟอร์มสินค้า (ต้นทุนเฉลี่ย: เจ้าของเห็นคนเดียว แก้ไขไม่ได้) */
function ProductModal({ id }: { id?: string }) {
  const s = useApp();
  const p = id ? P(id) : undefined, owner = s.role === 'owner';
  const [status, setStatus] = useState<'ขาย' | 'เลิกจำหน่าย'>(p?.status ?? 'ขาย');
  const cats = [...new Set(s.db.products.map((x) => x.cat))];
  return (
    <Modal code="C-01" title={id ? `แก้ไขสินค้า ${id}` : 'เพิ่มสินค้า'} size="lg"
      footer={<><span className="sp" /><button className="btn" onClick={closeModal}>ยกเลิก</button><button className="btn pri" onClick={() => { closeModal(); toast('บันทึกข้อมูลสินค้าแล้ว'); }}>บันทึก</button></>}>
      <div className="grid" style={{ gridTemplateColumns: '160px 1fr' }}>
        <button type="button" className="drop" style={{ height: 150 }}><Icon n="camera" s={28} /><br />รูปสินค้า<br /><span className="hint">คลิกเพื่ออัปโหลด</span></button>
        <div className="grid g2">
          <Field label="รหัสสินค้า" req><input className="in" defaultValue={p?.id ?? 'P-007'} readOnly={!!id} /></Field>
          <Field label="ชื่อสินค้า" req><input className="in" defaultValue={p?.name} /></Field>
          <Field label="หมวดหมู่" req><select className="in" defaultValue={p?.cat}>{cats.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="รายละเอียดใน 1 แพ็ค" req hint="ใช้แสดงผลเท่านั้น ไม่ตัดสต็อกรายชิ้น"><input className="in" defaultValue={p?.per} placeholder="เช่น ปากกา 12 ด้าม" /></Field>
          <Field label="ราคาขายต่อแพ็ค (บาท)" req><input className="in num" type="number" step="0.01" defaultValue={p?.price} /></Field>
          <Field label="จุดสั่งซื้อ (แพ็ค)" req><input className="in num" type="number" defaultValue={p?.rop ?? 10} /></Field>
          {owner && <Field label={<>ต้นทุนเฉลี่ยต่อแพ็ค <Icon n="lock" s={13} /></>} hint="เจ้าของเห็นคนเดียว · ระบบคำนวณจากการรับสินค้า แก้ไขไม่ได้"><input className="in num" readOnly value={p ? fmt(p.cost) : 'คำนวณเมื่อรับสินค้า'} /></Field>}
          <Field label="สถานะการขาย"><Seg value={status} onChange={setStatus} options={[['ขาย', 'ขาย'], ['เลิกจำหน่าย', 'เลิกจำหน่าย']]} /></Field>
        </div>
      </div>
    </Modal>
  );
}

export function ModalHost() {
  const { modal: m } = useApp();
  if (!m) return null;
  switch (m.type) {
    case 'b06': return <PaymentModal key={JSON.stringify(m.draft)} draft={m.draft} />;
    case 'b08': return <TaxConfirmModal draft={m.draft} />;
    case 'product': return <ProductModal id={m.id} />;
    case 'pdpa': return (
      <Modal code="A-01" title="ประกาศความเป็นส่วนตัว (PDPA)" footer={<><span className="sp" /><button className="btn pri" onClick={closeModal}>รับทราบ</button></>}>
        <p>โรงงานทรัพย์มั่งคั่งเก็บข้อมูลส่วนบุคคลของพนักงานและลูกค้า (ชื่อ อีเมล เบอร์โทร ที่อยู่ และประวัติการใช้งานระบบ) เพื่อใช้ในงานขาย การจัดส่ง และการออกเอกสารภาษีเท่านั้น</p>
        <p className="hint">ข้อความฉบับจริงจะได้รับจากผู้ว่าจ้าง (ข้อความนี้เป็นตัวอย่างใน Mockup)</p>
      </Modal>
    );
  }
}
```

## `src/modals/PaymentModals.tsx`

<sub>100 บรรทัด</sub>

```tsx
/** B-06 ยืนยันรับเงิน → B-08 ยืนยันก่อนออกใบกำกับภาษี */
import { useState } from 'react';
import { channelLabel, confirmPayment, getDetail, previewPaymentDocs, recordCheque } from '../api/mockApi';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { Alert, Field, RadioCard } from '../components/ui';
import { fmt } from '../lib/format';
import { closeModal, O, openModal, toast, useApp, type PaymentDraft } from '../store';
import type { PayChannel } from '../types';

export function newPaymentDraft(oid: string, idx: number): PaymentDraft {
  const p = getDetail(O(oid)!).pays[idx];
  return { oid, idx, ch: 'transfer', recv: p.amt.toFixed(2), date: '2026-11-22', slip: false, acct: 0, bank: 'ธนาคารกรุงเทพ', chqNo: '', chqDate: '2026-11-25' };
}

export function PaymentModal({ draft }: { draft: PaymentDraft }) {
  useApp();
  const [m, setM] = useState<PaymentDraft>(draft);
  const [err, setErr] = useState('');
  const set = (patch: Partial<PaymentDraft>) => setM({ ...m, ...patch });
  const o = O(m.oid)!, p = getDetail(o).pays[m.idx], docs = previewPaymentDocs(m), v = +m.recv || 0;
  const msg = !m.recv ? null
    : v < p.amt ? <Alert k="warn">ยอดยังไม่ครบ (ขาด {fmt(p.amt - v)} บาท) ระบบจะยังไม่ปลดล็อก/ยังไม่ปิดงาน</Alert>
    : v > p.amt ? <Alert k="info">จะบันทึกเป็นเงินรับเกิน {fmt(v - p.amt)} บาท</Alert>
    : <Alert k="ok">ยอดรับครบตามที่ต้องรับ</Alert>;

  const next = () => {
    if (!(v > 0)) return setErr('กรุณากรอกยอดรับจริง');
    if (m.ch === 'transfer' && !m.slip) return setErr('กรุณาแนบรูปสลิปการโอนเงิน');
    openModal({ type: 'b08', draft: m });
  };
  const saveCheque = () => {
    if (!m.chqNo) return setErr('กรุณากรอกเลขที่เช็ค');
    recordCheque(m); closeModal(); toast('บันทึกเช็คแล้ว สถานะ "รอผ่านบัญชี"');
  };
  const ch = (k: PayChannel, t: string, sub: string) => <RadioCard on={m.ch === k} title={t} sub={sub} onClick={() => { set({ ch: k }); setErr(''); }} />;

  return (
    <Modal code="B-06" title={`ยืนยันรับเงิน · ${o.id}`} size="lg"
      footer={<><button className="btn" onClick={closeModal}>ยกเลิก</button><span className="sp" />
        {m.ch === 'cheque' ? <button className="btn pri" onClick={saveCheque}>บันทึกเช็ค (รอผ่านบัญชี)</button> : <button className="btn pri" onClick={next}>ถัดไป: ตรวจข้อมูลก่อนออกเอกสาร</button>}</>}>
      <div className="grid g3 mb12">
        <Field label="งวดที่รับ"><input className="in" readOnly value={p.n} /></Field>
        <Field label="ยอดที่ต้องรับ"><input className="in num b" readOnly value={`${fmt(p.amt)} บาท`} /></Field>
        <Field label="วันที่รับเงิน" req><input className="in" type="date" value={m.date} onChange={(e) => set({ date: e.target.value })} /></Field>
      </div>
      <div className="lbl mb12">ช่องทาง</div>
      <div className="grid g3 mb12" role="radiogroup">{ch('cash', 'เงินสด', 'รับที่สำนักงาน')}{ch('transfer', 'โอนเงิน', 'แนบรูปสลิป')}{ch('cheque', 'เช็ค', 'รอผ่านบัญชีก่อนปลดล็อก')}</div>
      {m.ch === 'transfer' && (
        <div className="grid g2 mb12">
          <Field label="บัญชีปลายทาง" req><select className="in" value={m.acct} onChange={(e) => set({ acct: +e.target.value })}><option value={0}>ธ.กสิกรไทย xxx-x-x1234-x (บัญชีบริษัท)</option><option value={1}>ธ.กรุงเทพ xxx-x-x5678-x</option></select></Field>
          <Field label="รูปสลิป" req><button type="button" className={`drop ${m.slip ? 'ok' : ''}`} onClick={() => set({ slip: true })}><Icon n={m.slip ? 'check' : 'upload'} s={16} /> {m.slip ? 'slip_221169.jpg (แนบแล้ว)' : 'คลิกเพื่อแนบรูปสลิป'}</button></Field>
        </div>
      )}
      {m.ch === 'cheque' && (
        <>
          <div className="grid g3 mb12">
            <Field label="ธนาคาร" req><select className="in" value={m.bank} onChange={(e) => set({ bank: e.target.value })}><option>ธนาคารกรุงเทพ</option><option>ธนาคารกสิกรไทย</option><option>ธนาคารไทยพาณิชย์</option></select></Field>
            <Field label="เลขที่เช็ค" req><input className="in" value={m.chqNo} onChange={(e) => set({ chqNo: e.target.value })} /></Field>
            <Field label="วันที่หน้าเช็ค" req><input className="in" type="date" value={m.chqDate} onChange={(e) => set({ chqDate: e.target.value })} /></Field>
          </div>
          <div className="mb12"><Alert k="info">ระบบจะตั้งสถานะ <b>"รอผ่านบัญชี"</b> และยังไม่ปลดล็อกการจัดส่ง จนกว่าจะกด "เช็คผ่านแล้ว" ในหน้า B-13 (OI-10)</Alert></div>
        </>
      )}
      <div className="grid g2">
        <Field label="ยอดรับจริง (บาท)" req><input className="in num b" style={{ fontSize: 18, height: 44 }} type="number" step="0.01" value={m.recv} onChange={(e) => set({ recv: e.target.value })} /></Field>
        <div style={{ alignSelf: 'end' }}>{msg}</div>
      </div>
      <div className="lbl mt16 mb12">เอกสารที่จะออก</div>
      {docs.length ? (
        <table className="t" style={{ border: '1px solid var(--border)' }}><tbody>{docs.map((x) => (
          <tr key={x.no}><td><b>{x.t}</b><div className="hint">{x.desc}</div></td><td>{x.no}</td><td className="num">{x.before != null ? `${fmt(x.before)} + VAT ${fmt(x.vat)}` : fmt(x.amt)}</td></tr>
        ))}</tbody></table>
      ) : <div className="hint">ยังไม่ออกเอกสาร — ออกใบเสร็จรับเงินเมื่อเช็คผ่านบัญชี</div>}
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}

export function TaxConfirmModal({ draft }: { draft: PaymentDraft }) {
  const s = useApp();
  const o = O(draft.oid)!, c = s.db.customers[o.cust], docs = previewPaymentDocs(draft);
  const issue = () => {
    const r = confirmPayment(draft);
    closeModal();
    toast(`ออกเอกสาร ${r.docs.join(' และ ')} เรียบร้อย${r.unlocked ? ' · ปลดล็อกการจัดส่งแล้ว' : ''}`);
  };
  return (
    <Modal code="B-08" title="ตรวจข้อมูลก่อนออกใบกำกับภาษี"
      footer={<><button className="btn" onClick={() => openModal({ type: 'b06', draft })}>กลับไปแก้ไข</button><span className="sp" /><button className="btn pri" onClick={issue}><Icon n="tick" s={16} />ตรวจแล้ว ออกเอกสาร</button></>}>
      <p className="hint" style={{ marginTop: 0 }}>ข้อมูลต่อไปนี้จะพิมพ์ลงเอกสาร กรุณาตรวจให้ถูกต้อง · ช่องทาง {channelLabel[draft.ch]}</p>
      <dl className="kv" style={{ fontSize: 15 }}><dt>ชื่อลูกค้า</dt><dd>{c.name}</dd><dt>เลขประจำตัวผู้เสียภาษี</dt><dd>{c.tax}</dd><dt>สำนักงานใหญ่/สาขา</dt><dd>{c.branch}</dd><dt>ที่อยู่</dt><dd>{c.addr}</dd></dl>
      <table className="t mt16" style={{ border: '1px solid var(--border)' }}>
        <thead><tr><th>เอกสาร</th><th className="num">มูลค่า</th><th className="num">VAT 7%</th><th className="num">รวม</th></tr></thead>
        <tbody>{docs.map((x) => <tr key={x.no}><td><b>{x.no}</b><div className="hint">{x.t}</div></td><td className="num">{x.before != null ? fmt(x.before) : '–'}</td><td className="num">{x.before != null ? fmt(x.vat) : '–'}</td><td className="num">{fmt(x.amt)}</td></tr>)}</tbody>
      </table>
      <div className="mt12"><Alert k="warn"><b>ใบกำกับภาษีออกแล้วแก้ไขไม่ได้</b> หากข้อมูลผิดต้องยกเลิกและออกใบใหม่</Alert></div>
    </Modal>
  );
}
```

## `src/pages/Dashboard.tsx`

<sub>107 บรรทัด</sub>

```tsx
/** A-05 หน้าแรก (Dashboard) แยกตามตำแหน่ง — ลิงก์เฉพาะหน้าหลักที่เหลือ */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Donut } from '../components/Charts';
import { Icon } from '../components/Icon';
import { Card, Kpi, PageHeader, Seg, StatusBadge } from '../components/ui';
import { ROLES, SALES12 } from '../data/seed';
import { fmt, r2 } from '../lib/format';
import { C, lowStock, useApp } from '../store';

const ORDERS12 = [96, 88, 104, 99, 110, 121, 82, 93, 106, 101, 112, 121];
const SPARK = {
  sales: SALES12.data.slice(-8), pending: [3, 2, 4, 3, 2, 3, 1, 1], back: [0, 1, 1, 3, 2, 2, 2, 2],
  due: [1, 2, 1, 2, 3, 2, 1, 1], quote: [2, 3, 2, 1, 2, 3, 2, 1], low: [5, 4, 3, 3, 2, 2, 2, 2],
};
const TOP5 = [
  { label: 'กระดาษ A4', value: 182, color: '#F97316' },
  { label: 'ดินสอ 2B', value: 140, color: '#FBBF24' },
  { label: 'ปากกาน้ำเงิน', value: 126, color: '#171717' },
  { label: 'สมุดปกอ่อน', value: 88, color: '#A3A3A3' },
  { label: 'แฟ้ม 3 นิ้ว', value: 41, color: '#D4D4D4' },
];

export default function Dashboard() {
  const s = useApp();
  const nav = useNavigate();
  const [series, setSeries] = useState<'sales' | 'orders'>('sales');
  const orders = (tab: string) => nav(`/orders?tab=${tab}`);
  const pend = s.db.orders.filter((o) => o.st === 'pending');
  const pendSum = pend.reduce((a, o) => a + o.total, 0);
  const recent = s.db.orders.filter((o) => o.st !== 'quote' && o.st !== 'expired').slice(0, 5);
  const head = <PageHeader code="A-05" title={`สวัสดี ${ROLES[s.role].name}`} sub="ติดตามยอดขาย เอกสาร และสต็อกของวันนี้ · วันอาทิตย์ที่ 22 พฤศจิกายน 2569" />;

  const low = (
    <Card title={<><Icon n="box" />สินค้าใกล้หมด</>} right={<a onClick={() => nav('/products?low=1')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>} body={false}>
      <table className="t"><thead><tr><th>สินค้า</th><th className="num">คงเหลือ</th><th className="num">จุดสั่งซื้อ</th></tr></thead>
        <tbody>{lowStock().map((p) => (
          <tr key={p.id} className="click" onClick={() => nav('/products?low=1')}>
            <td><div className="row"><span className="thumb"><Icon n="box" s={16} /></span><div><b>{p.name}</b><div className="hint">{p.id}{p.note ? ` · ${p.note}` : ''}</div></div></div></td>
            <td className="num red b">{p.onhand} แพ็ค</td><td className="num">{p.rop} แพ็ค</td>
          </tr>
        ))}</tbody></table>
    </Card>
  );
  const recentOrders = (
    <Card title={<><Icon n="doc" />ออเดอร์และเอกสารล่าสุด</>} right={<a onClick={() => nav('/orders')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>} body={false}>
      <table className="t"><thead><tr><th>เลขที่</th><th>ลูกค้า</th><th className="num">ยอดรวม</th><th>สถานะ</th></tr></thead>
        <tbody>{recent.map((o) => <tr key={o.id} className="click" onClick={() => nav(`/orders/${o.id}`)}><td className="b">{o.id}</td><td>{C(o.cust).name}</td><td className="num">{fmt(o.total)}</td><td><StatusBadge st={o.st} /></td></tr>)}</tbody></table>
    </Card>
  );

  if (s.role === 'owner') {
    const d = SALES12.data, pct = r2(((d[11] - d[10]) / d[10]) * 100);
    return (
      <>
        {head}
        <div className="grid g5 mb12">
          <Kpi dark spark={SPARK.sales} label="ยอดขายเดือนนี้" icon="chart" value={fmt(d[11])} sub={<><span className="up">↑ {pct}%</span> จาก ต.ค. 2569</>} onClick={() => orders('all')} />
          <Kpi spark={SPARK.pending} label="ออเดอร์รอชำระ" icon="doc" value={<>{pend.length} <small>รายการ</small></>} sub={`${fmt(pendSum)} บาท`} onClick={() => orders('pending')} />
          <Kpi spark={SPARK.back} label="ยอดค้างส่ง" icon="box" value={<>2 <small>แพ็ค</small></>} sub="1 ออเดอร์ · รอสินค้าเข้า" onClick={() => orders('partial')} />
          <Kpi spark={SPARK.low} label="สินค้าใกล้หมด" icon="alert" value={<>{lowStock().length} <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products?low=1')} />
          <Kpi spark={SPARK.due} label="ค้างเก็บงวดที่ 2" icon="cash" value="535.00" sub="1 ออเดอร์ (SO-256911-0001)" onClick={() => orders('partial')} />
        </div>
        <div className="grid g21 mb12">
          <Card title={<><Icon n="chart" />ยอดขาย 12 เดือน</>} right={<Seg value={series} onChange={setSeries} options={[['sales', 'ยอดขาย'], ['orders', 'ออเดอร์']]} />}>
            <div className="hint" style={{ marginTop: -6, marginBottom: 8 }}>ธ.ค. 2568 – พ.ย. 2569 · {series === 'sales' ? 'หน่วย: บาท (ไม่รวม VAT)' : 'หน่วย: ออเดอร์'} · ชี้เมาส์เพื่อดูแต่ละเดือน</div>
            {series === 'sales'
              ? <AreaChart key="s" labels={SALES12.labels} data={d} label="กราฟยอดขาย 12 เดือน" />
              : <AreaChart key="o" labels={SALES12.labels} data={ORDERS12} unit="ออเดอร์" money={false} label="กราฟจำนวนออเดอร์ 12 เดือน" />}
          </Card>
          <Card title={<><Icon n="check" />5 อันดับสินค้าขายดี</>} right={<span className="hint">พ.ย. 2569</span>}>
            <Donut slices={TOP5} center="577" sub="แพ็ครวม" unit="แพ็ค" />
          </Card>
        </div>
        <div className="grid g2">{recentOrders}{low}</div>
      </>
    );
  }

  if (s.role === 'sales')
    return (
      <>
        {head}
        <div className="grid g4 mb12">
          <Kpi dark spark={SPARK.pending} label="ออเดอร์รอชำระ" icon="doc" value={<>{pend.length} <small>รายการ</small></>} sub={`${fmt(pendSum)} บาท`} onClick={() => orders('pending')} />
          <Kpi spark={SPARK.quote} label="ใบเสนอราคาจะหมดอายุใน 7 วัน" icon="clock" value={<>1 <small>ใบ</small></>} sub="QT-256910-0015 · 25 พ.ย." onClick={() => orders('quote')} />
          <Kpi spark={SPARK.due} label="ยอดค้างเก็บงวดที่ 2" icon="cash" value="535.00" sub="1 ออเดอร์ (SO-256911-0001)" onClick={() => orders('partial')} />
          <Kpi spark={SPARK.low} label="สินค้าใกล้หมด" icon="box" value={<>{lowStock().length} <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products?low=1')} />
        </div>
        <div className="grid g2">{recentOrders}{low}</div>
        <p className="hint mt12">หน้าแรกของฝ่ายขายไม่แสดงต้นทุนและกำไร</p>
      </>
    );

  return (
    <>
      {head}
      <div className="grid g4 mb12">
        <Kpi dark spark={SPARK.low} label="สินค้าใกล้หมด" icon="alert" value={<>{lowStock().length} <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products?low=1')} />
        <Kpi spark={SPARK.back} label="สินค้าทั้งหมด" icon="box" value={<>{s.db.products.length} <small>รายการ</small></>} sub={`สถานะขาย ${s.db.products.filter((p) => p.status === 'ขาย').length}`} onClick={() => nav('/products')} />
        <Kpi spark={SPARK.pending} label="จองแล้วรวม" icon="clip" value={<>{s.db.products.reduce((a, p) => a + p.res, 0)} <small>แพ็ค</small></>} sub="รอส่งให้ลูกค้า" onClick={() => nav('/products')} />
        <Kpi spark={SPARK.due} label="คลังชำรุด" icon="trash" value={<>{s.db.products.reduce((a, p) => a + p.dmg, 0)} <small>แพ็ค</small></>} sub="รอส่งคืน/ตัดจำหน่าย" onClick={() => nav('/products')} />
      </div>
      {low}
    </>
  );
}
```

## `src/pages/Placeholders.tsx`

<sub>31 บรรทัด</sub>

```tsx
import { useNavigate } from 'react-router-dom';
import { ROLES } from '../data/seed';
import { SCREENS } from '../lib/screens';
import { Empty, PageHeader } from '../components/ui';

/** หน้าที่ยังไม่มี ⭐ (ทำในรอบถัดไป) */
export function Soon({ code }: { code: string }) {
  const nav = useNavigate();
  return (
    <>
      <PageHeader code={code} title={SCREENS[code].t} />
      <div className="card"><Empty icon="clock" title="หน้านี้อยู่ในรอบถัดไป">
        <p>หน้า {code} ไม่มี ⭐ จึงยังไม่ได้ทำในรอบแรก<br />ดูรายละเอียดหน้าจอได้ในเอกสารข้อกำหนด Mockup UI</p>
        <button className="btn pri" onClick={() => nav('/dashboard')}>กลับหน้าแรก</button>
      </Empty></div>
    </>
  );
}
/** A-08 ไม่มีสิทธิ์เข้าถึง */
export function Denied({ code }: { code: string }) {
  const nav = useNavigate();
  const sc = SCREENS[code];
  return (
    <div className="card" style={{ maxWidth: 560, margin: '40px auto' }}>
      <Empty icon="lock" title="คุณไม่มีสิทธิ์เข้าหน้านี้" tone="err">
        <p>หน้า {code} {sc.t} ใช้ได้เฉพาะ {sc.r.map((r) => ROLES[r].title).join(', ')}</p>
        <button className="btn pri" onClick={() => nav('/dashboard')}>กลับหน้าแรก</button>
      </Empty>
    </div>
  );
}
```

## `src/pages/auth/AuthLayout.tsx`

<sub>24 บรรทัด</sub>

```tsx
import type { ReactNode } from 'react';
import { nowT } from '../../lib/format';
import { useApp } from '../../store';

export const AuthBrand = () => (
  <div className="au-brand"><div className="logo" style={{ width: 44, height: 44 }}>ทม</div>
    <div><b>ระบบบริหารคลังและงานขาย – โรงงานทรัพย์มั่งคั่ง</b><small>Warehouse &amp; Sales Management</small></div></div>
);

/** หน้าก่อนเข้าสู่ระบบ แสดงได้ทั้งแบบ Notebook และมือถือ */
export function AuthLayout({ children, demo }: { children: ReactNode; demo: ReactNode }) {
  const s = useApp();
  if (s.device !== 'desktop')
    return (
      <div className="stage">
        <div className={`phone ${s.device === 'm360' ? 'w360' : ''}`}>
          <div className="m-status"><span>{nowT()}</span><span>4G · 82%</span></div>
          <div className="m-scroll white" style={{ padding: '20px 18px' }}>{children}</div>
        </div>
        {demo}
      </div>
    );
  return <div className="auth"><div className="auth-card">{children}</div>{demo}</div>;
}
```

## `src/pages/auth/Login.tsx`

<sub>76 บรรทัด</sub>

```tsx
/** A-01 เข้าสู่ระบบ (ตัดขั้นตอน 2FA ออกแล้ว) */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../components/ui';
import { ACCOUNTS, ROLES } from '../../data/seed';
import { openModal, setRole, toast } from '../../store';
import type { Role } from '../../types';
import { AuthBrand, AuthLayout } from './AuthLayout';

const DEMO_PASSWORD = 'demo1234';
const DEMO_ACCOUNTS = ACCOUNTS.filter((a) => a.role !== 'driver');

export default function Login() {
  const nav = useNavigate();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [err, setErr] = useState('');
  const locked = attempts >= 5;

  const enter = (role: Role) => {
    setRole(role);
    toast('เข้าสู่ระบบในชื่อ ' + ROLES[role].name);
    nav('/dashboard');
  };
  const login = () => {
    if (!user || !pass) return setErr('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
    const acc = DEMO_ACCOUNTS.find((a) => a.u === user.trim() || a.email === user.trim());
    if (!acc || pass !== DEMO_PASSWORD) {
      const n = attempts + 1;
      setAttempts(n);
      return setErr(n >= 5 ? '' : `ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เหลืออีก ${5 - n} ครั้ง)`);
    }
    setAttempts(0); setErr('');
    enter(acc.role);
  };

  const demo = (
    <div className="demo">
      <h4>ตัวช่วย Mockup (ไม่อยู่ในระบบจริง)</h4>
      <div className="hint" style={{ color: '#92400E' }}>กดเพื่อกรอกบัญชีทดลอง · รหัสผ่าน <b>{DEMO_PASSWORD}</b><br />ใส่รหัสผิดเพื่อดูข้อความแจ้งเตือน</div>
      <div className="stack mt8">
        {DEMO_ACCOUNTS.map((a) => (
          <button key={a.u} className="btn sm block" onClick={() => { setUser(a.u); setPass(DEMO_PASSWORD); setErr(''); setAttempts(0); }}>
            {ROLES[a.role].title} · {a.u}
          </button>
        ))}
      </div>
      <div className="row wrap mt8">
        <button className="btn sm" onClick={() => { setAttempts(3); setErr('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เหลืออีก 2 ครั้ง)'); }}>สถานะ: รหัสผิด</button>
        <button className="btn sm" onClick={() => setAttempts(5)}>สถานะ: ถูกล็อก</button>
        <button className="btn sm" onClick={() => { setAttempts(0); setErr(''); }}>ล้าง</button>
      </div>
    </div>
  );

  return (
    <AuthLayout demo={demo}>
      <AuthBrand />
      <h2 className="au-t">เข้าสู่ระบบ</h2>
      <p className="hint" style={{ margin: '0 0 16px' }}>สำหรับพนักงานโรงงานทรัพย์มั่งคั่ง</p>
      {locked && <div className="mb12"><Alert k="err" icon="lock">บัญชีถูกล็อกชั่วคราว 15 นาที เนื่องจากใส่รหัสผ่านผิด 5 ครั้ง</Alert></div>}
      {!locked && err && <div className="mb12"><Alert k="err">{err}</Alert></div>}
      <form className="fg" onSubmit={(e) => { e.preventDefault(); login(); }}>
        <div className="f"><label htmlFor="lg-u">ชื่อผู้ใช้หรืออีเมล</label>
          <input id="lg-u" className="in" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" placeholder="เช่น somying" disabled={locked} /></div>
        <div className="f"><label htmlFor="lg-p">รหัสผ่าน</label>
          <div className="pw"><input id="lg-p" className="in" type={show ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" disabled={locked} />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'ซ่อน' : 'แสดง'}</button></div></div>
        <button className="btn pri block lg" type="submit" disabled={locked}>เข้าสู่ระบบ</button>
      </form>
      <p className="center hint mt16"><a onClick={() => openModal({ type: 'pdpa' })}>ประกาศความเป็นส่วนตัว (PDPA)</a></p>
    </AuthLayout>
  );
}
```

## `src/pages/sales/OrderList.tsx`

<sub>70 บรรทัด</sub>

```tsx
/** B-02 รายการออเดอร์ */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader, StatusBadge } from '../../components/ui';
import { fmt } from '../../lib/format';
import { useApp } from '../../store';
import type { OrderStatus } from '../../types';

type Tab = 'all' | OrderStatus;
const TABS: [Tab, string][] = [['all', 'ทั้งหมด'], ['quote', 'ใบเสนอราคา'], ['expired', 'หมดอายุ'], ['pending', 'รอชำระ'], ['ready', 'พร้อมส่ง'], ['partial', 'ส่งบางส่วน'], ['comp', 'รอส่งชดเชย'], ['closed', 'ปิดงาน'], ['cancel', 'ยกเลิก']];

export default function OrderList() {
  const s = useApp();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') as Tab) || 'all';
  const [cust, setCust] = useState('');
  const [term, setTerm] = useState('');
  const [q, setQ] = useState('');
  const base = s.db.orders.filter((o) => (!cust || o.cust === cust) && (!term || o.term === term) && (!q || `${o.id} ${s.db.customers[o.cust].name}`.toLowerCase().includes(q.toLowerCase())));
  const list = base.filter((o) => tab === 'all' || o.st === tab);
  const count = (k: Tab) => (k === 'all' ? base.length : base.filter((o) => o.st === k).length);
  const dash = (o: { st: OrderStatus }) => o.st === 'quote' || o.st === 'expired' || o.st === 'cancel';

  return (
    <>
      <PageHeader code="B-02" title="รายการออเดอร์และเอกสาร" sub="ใบเสนอราคาและออเดอร์ทั้งหมด กดแถวเพื่อดูรายละเอียดและเอกสาร" />
      <div className="card">
        <div className="card-b" style={{ paddingBottom: 0 }}>
          <div className="tabs" role="tablist">
            {TABS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setSp(k === 'all' ? {} : { tab: k })}>{l}<span className="cnt">{count(k)}</span></button>
            ))}
          </div>
          <div className="row wrap mb12">
            <div className="f" style={{ width: 150 }}><label>ตั้งแต่วันที่</label><input className="in" type="date" defaultValue="2026-10-01" /></div>
            <div className="f" style={{ width: 150 }}><label>ถึงวันที่</label><input className="in" type="date" defaultValue="2026-11-30" /></div>
            <div className="f" style={{ width: 260 }}><label>ลูกค้า</label>
              <select className="in" value={cust} onChange={(e) => setCust(e.target.value)}><option value="">ทุกลูกค้า</option>
                {Object.values(s.db.customers).map((c) => <option key={c.id} value={c.id}>{c.id} {c.name}</option>)}</select></div>
            <div className="f" style={{ width: 150 }}><label>เงื่อนไขชำระ</label>
              <select className="in" value={term} onChange={(e) => setTerm(e.target.value)}><option value="">ทั้งหมด</option><option>100%</option><option>50/50</option></select></div>
            <div className="f sp"><label>ค้นหา</label><input className="in" placeholder="เลขที่หรือชื่อลูกค้า" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>
        </div>
        <div className="tbl-wrap">
          <table className="t">
            <thead><tr><th>เลขที่</th><th>วันที่</th><th>ลูกค้า</th><th className="num">ยอดรวม (บาท)</th><th>เงื่อนไขชำระ</th><th className="num">ชำระแล้ว / คงเหลือ</th><th className="num">ส่งแล้ว</th><th>สถานะ</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} className="click" onClick={() => nav(`/orders/${o.id}`)}>
                  <td className="b">{o.id}</td>
                  <td>{o.date}{o.exp && <div className="hint">หมดอายุ {o.exp}</div>}</td>
                  <td>{s.db.customers[o.cust].name}</td>
                  <td className="num">{fmt(o.total)}</td>
                  <td>{o.term === '50/50' ? '50/50 (เคสที่ 2)' : '100% (เคสที่ 1)'}</td>
                  <td className="num">{dash(o) ? <span className="muted">–</span> : <>{fmt(o.paid)} / <span className={o.total - o.paid > 0 ? '' : 'muted'}>{fmt(o.total - o.paid)}</span></>}</td>
                  <td className="num">{dash(o) ? <span className="muted">–</span> : `${o.sent}/${o.qty} แพ็ค`}</td>
                  <td><StatusBadge st={o.st} /></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={8}><div className="empty">ไม่มีรายการในแท็บนี้</div></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="card-b hint">แสดง {list.length} รายการ</div>
      </div>
    </>
  );
}
```

## `src/pages/sales/OrderDetail.tsx`

<sub>129 บรรทัด</sub>

```tsx
/** B-05 รายละเอียดออเดอร์ (หน้าสำคัญที่สุด) */
import { Fragment, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getDetail } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Card, PageHeader, PayBadge, StatusBadge } from '../../components/ui';
import { fmt } from '../../lib/format';
import { O, openModal, P, toast, useApp } from '../../store';
import { newPaymentDraft } from '../../modals/PaymentModals';

const STEPS = ['ใบเสนอราคา', 'รอชำระ', 'พร้อมส่ง', 'ส่งบางส่วน', 'ปิดงาน'];
const STEP_IDX = { quote: 0, expired: 0, pending: 1, ready: 2, partial: 3, comp: 3, closed: 4, cancel: -1 } as const;

export default function OrderDetail() {
  const s = useApp();
  const nav = useNavigate();
  const { id = '' } = useParams();
  const [tab, setTab] = useState<'ov' | 'hist'>('ov');
  const o = O(id);
  if (!o) return <Alert k="err">ไม่พบออเดอร์ {id}</Alert>;
  const c = s.db.customers[o.cust], d = getDetail(o), owner = s.role === 'owner';
  const isQ = o.st === 'quote' || o.st === 'expired';
  const idx = STEP_IDX[o.st];
  const firstDue = d.pays.findIndex((p) => p.st === 'due' || p.st === 'partial');
  const remain = o.total - o.paid;
  const openDoc = (no: string) => (no === 'TX-256911-0001' ? nav(`/docs/${no}`) : toast(`เปิด PDF ${no}.pdf (ตัวอย่างใบกำกับภาษีดูได้ที่ TX-256911-0001)`));

  return (
    <>
      <PageHeader code="B-05" title="รายละเอียดออเดอร์" crumb={<><a onClick={() => nav('/orders')}>ออเดอร์</a> / {o.id}</>} />
      <div className="card mb12"><div className="card-b">
        <div className="row wrap between">
          <div>
            <div className="row"><h2 style={{ margin: 0, fontSize: 20 }}>{o.id}</h2><StatusBadge st={o.st} /></div>
            <div className="hint">{c.name} · {c.type} · {c.branch} · สั่งเมื่อ {o.date} · เงื่อนไข {o.term === '50/50' ? 'เคสที่ 2 (50/50)' : 'เคสที่ 1 (100%)'}</div>
          </div>
          <dl className="kv" style={{ gridTemplateColumns: 'auto auto' }}><dt>ยอดรวมทั้งสิ้น</dt><dd className="num b" style={{ fontSize: 18 }}>{fmt(o.total)}</dd></dl>
        </div>
        {o.st !== 'cancel' && (
          <div className="steps" aria-label="ขั้นตอนออเดอร์">
            {STEPS.map((st, i) => {
              const done = i < idx || idx === 4;
              return (
                <Fragment key={st}>
                  {i > 0 && <div className={`step-line ${i <= idx ? 'done' : ''}`} />}
                  <div className={`step ${done ? 'done' : i === idx ? 'cur' : ''}`}>
                    <span className="c">{done ? '✓' : i + 1}</span>{st}{i === 3 && o.st === 'comp' && ' · รอส่งชดเชย'}
                  </div>
                </Fragment>
              );
            })}
          </div>
        )}
      </div></div>
      {d.cancelNote && <div className="mb12"><Alert k="err">{d.cancelNote}</Alert></div>}

      <div className="tabs">
        <button className={`tab ${tab === 'ov' ? 'on' : ''}`} onClick={() => setTab('ov')}>ภาพรวม</button>
        {owner && <button className={`tab ${tab === 'hist' ? 'on' : ''}`} onClick={() => setTab('hist')}>ประวัติ <span className="hint">(เจ้าของเท่านั้น)</span></button>}
      </div>

      {tab === 'hist' && owner ? (
        <div className="card"><table className="t"><thead><tr><th>เวลา</th><th>ผู้ใช้</th><th>การกระทำ</th></tr></thead>
          <tbody>{[...d.hist].reverse().map((h, i) => <tr key={i}><td style={{ whiteSpace: 'nowrap' }}>{h[0]}</td><td>{h[1]}</td><td>{h[2]}</td></tr>)}</tbody></table></div>
      ) : (
        <div className="grid g2">
          <Card title="การชำระเงิน">
            {isQ ? <div className="hint">ยังไม่ออกใบแจ้งหนี้ (รอลูกค้ายืนยันใบเสนอราคา)</div> : (
              <>
                {d.pays.map((p, i) => (
                  <div className="li" key={i}>
                    <div className="sp"><div className="tt">{p.n}</div><div className="ss">{p.info}</div></div>
                    <b className="num">{fmt(p.amt)}</b><PayBadge st={p.st} />
                    {i === firstDue && o.st !== 'cancel' && <button className="btn pri sm" onClick={() => openModal({ type: 'b06', draft: newPaymentDraft(o.id, i) })}>ยืนยันรับเงิน</button>}
                  </div>
                ))}
                <div className="row between mt12" style={{ fontSize: 14 }}>
                  <span>ชำระแล้ว <b className="num">{fmt(o.paid)}</b></span>
                  <span>คงเหลือ <b className={`num ${remain > 0 && o.st !== 'cancel' ? '' : 'green'}`}>{fmt(o.st === 'cancel' ? 0 : remain)}</b></span>
                </div>
                {d.over ? <div className="mt8"><Alert k="info">มีเงินรับเกิน <b>{fmt(d.over)}</b> บาท (รอคืนลูกค้าหรือหักงวดถัดไป)</Alert></div> : null}
              </>
            )}
          </Card>

          <Card title="การจัดส่ง" body={false}>
            <table className="t"><thead><tr><th>สินค้า</th><th className="num">สั่ง</th><th className="num">ส่งแล้ว</th><th className="num">ค้างส่ง</th><th className="num">จองแล้ว</th></tr></thead>
              <tbody>{d.dl.map((l) => <tr key={l.p}><td>{l.p} {P(l.p).name}</td><td className="num">{l.q} แพ็ค</td><td className="num">{l.sent} แพ็ค</td><td className={`num ${l.q - l.sent > 0 && !isQ && o.st !== 'cancel' ? 'b' : ''}`}>{l.q - l.sent} แพ็ค</td><td className="num">{l.res} แพ็ค</td></tr>)}</tbody></table>
            <div className="card-b" style={{ borderTop: '1px solid var(--border)' }}>
              <div className="lbl mb12">รอบส่ง</div>
              {d.rounds.length ? d.rounds.map((r) => (
                <div className="li" key={r.dn}>
                  <div className="sp"><div className="tt">{r.dn} · {r.r}</div><div className="ss">{r.date} · {r.q} แพ็ค</div></div>
                  {r.st === 'ok' ? <Badge k="b-ok">ส่งสำเร็จ</Badge> : r.st === 'fail' ? <Badge k="b-err">ส่งไม่สำเร็จ</Badge> : <Badge k="b-warn">{r.date.startsWith('รอ') ? 'รอสินค้า' : 'รอจัดส่ง'}</Badge>}
                </div>
              )) : <div className="hint">ยังไม่มีรอบส่ง</div>}
              {d.note && <div className="mt8"><Alert k={o.st === 'expired' ? 'err' : 'info'}>{d.note}</Alert></div>}
            </div>
          </Card>

          <Card title="เอกสาร" body={false}>
            <table className="t"><thead><tr><th>เลขที่</th><th>ประเภท</th><th>วันที่</th><th className="num">ยอด</th><th>ต้นฉบับทางไปรษณีย์</th></tr></thead>
              <tbody>{d.docs.map((x) => (
                <tr key={x.no} className="click" onClick={() => openDoc(x.no)}>
                  <td><a>{x.no}</a></td><td>{x.t}</td><td style={{ whiteSpace: 'nowrap' }}>{x.date}</td>
                  <td className="num">{x.amt != null ? fmt(x.amt) : '–'}</td><td className="sub">{x.tax ? x.mail ?? 'รอส่ง' : '–'}</td>
                </tr>
              ))}</tbody></table>
          </Card>

          <Card title="เคลม">
            {d.claims.length ? d.claims.map((k) => (
              <div className="li" key={k.no}>
                <div className="sp"><div className="tt">{k.no} · {k.p} {P(k.p).name} {k.q} แพ็ค</div><div className="ss">{k.date} · บันทึกโดย {k.by}</div></div>
                <Badge k={k.st === 'ส่งแล้ว' ? 'b-ok' : 'b-purple'}>ส่งชดเชย: {k.st}</Badge>
              </div>
            )) : <div className="hint mb12">ไม่มีรายการเคลม</div>}
            {!isQ && o.st !== 'cancel' && (
              <div className="mt8">
                <button className="btn sm" disabled={!d.claimOpen} onClick={() => toast('เปิดฟอร์มบันทึกเคลมที่ลูกค้าแจ้งภายหลัง')}><Icon n="plus" s={16} />บันทึกเคลมที่ลูกค้าแจ้งภายหลัง</button>
                <div className="hint mt8">แจ้งได้ภายใน 7 วันหลังส่งมอบ{d.claimUntil && ` (ถึง ${d.claimUntil})${d.claimOpen ? '' : ' · เกินระยะรับแจ้งแล้ว'}`}</div>
              </div>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
```

## `src/pages/sales/TaxInvoice.tsx`

<sub>78 บรรทัด</sub>

```tsx
/** B-09 ใบเสร็จรับเงิน/ใบกำกับภาษี (เอกสาร A4) — หลังบ้านจริงจะสร้าง PDF ด้วยฟอนต์ TH Sarabun New */
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { PageHeader, Seg } from '../../components/ui';
import { COMPANY } from '../../data/seed';
import { bahtText, fmt } from '../../lib/format';
import { useApp } from '../../store';

export function PaperHead({ title, no, date, extra }: { title: string; no: string; date: string; extra?: ReactNode }) {
  return (
    <div className="row between" style={{ alignItems: 'flex-start' }}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
        <div className="logo" style={{ width: 60, height: 60, fontSize: 20, borderRadius: 10 }}>ทม</div>
        <div style={{ fontSize: 13 }}><b style={{ fontSize: 17 }}>{COMPANY.name} ({COMPANY.branch})</b><br />{COMPANY.addr}<br />โทร {COMPANY.tel}<br />เลขประจำตัวผู้เสียภาษีอากร {COMPANY.tax}</div>
      </div>
      <div style={{ textAlign: 'right', flex: 'none', whiteSpace: 'nowrap' }}>
        <h1>{title}</h1>{extra}
        <table style={{ marginLeft: 'auto', marginTop: 6, fontSize: 13 }}><tbody>
          <tr><td style={{ paddingRight: 10 }}>เลขที่</td><td><b>{no}</b></td></tr>
          <tr><td style={{ paddingRight: 10 }}>วันที่</td><td><b>{date}</b></td></tr>
        </tbody></table>
      </div>
    </div>
  );
}

export default function TaxInvoice() {
  const s = useApp();
  const nav = useNavigate();
  const [copy, setCopy] = useState<'orig' | 'copy'>('orig');
  const [voided, setVoided] = useState(false);
  const c = s.db.customers['C-001'];
  return (
    <>
      <PageHeader code="B-09" title="ใบเสร็จรับเงิน/ใบกำกับภาษี" sub="ตัวอย่างไฟล์ PDF ขนาด A4 · ใบเสนอราคา ใบแจ้งหนี้ และใบเสร็จรับเงินใช้ส่วนหัวและท้ายแบบเดียวกัน"
        crumb={<><a onClick={() => nav('/orders')}>ออเดอร์</a> / <a onClick={() => nav('/orders/SO-256911-0001')}>SO-256911-0001</a> / TX-256911-0001</>}
        actions={<button className="btn" onClick={() => nav('/orders/SO-256911-0001')}><Icon n="chevL" s={16} />กลับไปออเดอร์</button>} />
      <div className="docbar">
        <Seg value={copy} onChange={setCopy} options={[['orig', 'ต้นฉบับ'], ['copy', 'สำเนา']]} />
        <label className="chk"><input type="checkbox" checked={voided} onChange={(e) => setVoided(e.target.checked)} /> แสดงฉบับที่มีลายน้ำ "ยกเลิก"</label>
        <span className="sp" />
        <button className="btn pri" onClick={() => window.print()}><Icon n="printer" s={16} />พิมพ์</button>
      </div>
      <div className="docstage"><div className="paper">
        {voided && <div className="wm"><span>ยกเลิก</span></div>}
        <PaperHead title="ใบเสร็จรับเงิน/ใบกำกับภาษี" no="TX-256911-0001" date="04/11/2569" extra={<div className="orig">{copy === 'copy' ? 'สำเนา' : 'ต้นฉบับ'}</div>} />
        <div className="box" style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 24px' }}>
          <div><b>ลูกค้า / ผู้ซื้อ</b><br />{c.name}<br />{c.addr}</div>
          <div style={{ fontSize: 13 }}>เลขประจำตัวผู้เสียภาษี<br /><b>{c.tax}</b><br />{c.branch}</div>
        </div>
        <table className="dt" style={{ marginTop: 14 }}>
          <thead><tr><th style={{ width: 44 }}>ลำดับ</th><th>รายการ</th><th style={{ width: 80 }}>จำนวน (แพ็ค)</th><th style={{ width: 90 }}>ราคาต่อแพ็ค</th><th style={{ width: 70 }}>ส่วนลด</th><th style={{ width: 100 }}>จำนวนเงิน</th></tr></thead>
          <tbody>
            <tr><td className="center">1</td><td>ปากกาลูกลื่นสีน้ำเงิน (P-001) · 1 แพ็ค = 12 ด้าม<br /><span style={{ fontSize: 12 }}>รับชำระงวดที่ 1 (50%) ตามใบแจ้งหนี้ IV-256911-0001</span></td><td className="num">5</td><td className="num">100.00</td><td className="num">0.00</td><td className="num">500.00</td></tr>
            {Array.from({ length: 7 }, (_, i) => <tr key={i}><td style={{ height: 26 }} /><td /><td /><td /><td /><td /></tr>)}
          </tbody>
        </table>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', marginTop: -1 }}>
          <div className="box" style={{ borderRadius: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>( {bahtText(535)} )</div>
          <table className="dt"><tbody>
            {[['รวมเงิน', 500], ['ส่วนลด', 0], ['มูลค่าก่อน VAT', 500], ['ภาษีมูลค่าเพิ่ม 7%', 35]].map(([l, v]) => <tr key={l}><td>{l}</td><td className="num">{fmt(+v)}</td></tr>)}
            <tr><td><b>ยอดรวมทั้งสิ้น</b></td><td className="num"><b>535.00</b></td></tr>
          </tbody></table>
        </div>
        <div style={{ marginTop: 14, fontSize: 13 }}>อ้างอิง: ใบแจ้งหนี้ IV-256911-0001 · ออเดอร์ SO-256911-0001<br />
          ชำระโดย: ☐ เงินสด &nbsp; ☑ โอนเงิน ธ.กสิกรไทย xxx-x-x1234-x วันที่ 04/11/2569 &nbsp; ☐ เช็ค ธนาคาร ......... เลขที่ ......... ลงวันที่ .........</div>
        <div className="sign">
          <div><div className="ln" />ผู้รับเงิน (สมหญิง ใจดี)<br />วันที่ 04/11/2569</div>
          <div><div className="ln" />ผู้มีอำนาจลงนาม<br />วันที่ ......../......../........</div>
        </div>
        <div style={{ position: 'absolute', bottom: 28, left: 52, right: 52, fontSize: 11, color: '#555', display: 'flex', justifyContent: 'space-between' }}>
          <span>เอกสารออกโดยระบบบริหารคลังและงานขาย · หน้า 1/1</span><span>ฟอนต์ไฟล์จริง: TH Sarabun New (ฝังในไฟล์ PDF)</span>
        </div>
      </div></div>
    </>
  );
}
```

## `src/pages/stock/Products.tsx`

<sub>61 บรรทัด</sub>

```tsx
/** C-01 สินค้าและสต็อก (ฝ่ายขายดูได้อย่างเดียว) */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Kpi, PageHeader } from '../../components/ui';
import { lowStock, openModal, toast, useApp } from '../../store';

export default function Products() {
  const s = useApp();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const low = sp.get('low') === '1';
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [st, setSt] = useState('ขาย');
  const canEdit = s.role !== 'sales';
  const cats = [...new Set(s.db.products.map((p) => p.cat))];
  const list = s.db.products.filter((p) => (!q || (p.id + p.name).toLowerCase().includes(q.toLowerCase())) && (!cat || p.cat === cat) && (!low || p.onhand < p.rop) && (!st || p.status === st));

  return (
    <>
      <PageHeader code="C-01" title="สินค้าและสต็อก" sub="หน่วยนับเป็นแพ็คทุกรายการ · กดแถวเพื่อเปิด Stock Card (C-02)"
        actions={<>
          <button className="btn" onClick={() => toast('ส่งออก Excel: สินค้าและสต็อก_221169.xlsx')}><Icon n="download" s={16} />ส่งออก Excel</button>
          {canEdit && <button className="btn pri" onClick={() => openModal({ type: 'product' })}><Icon n="plus" s={16} />เพิ่มสินค้า</button>}
        </>} />
      {!canEdit && <div className="mb12"><Alert k="info">ฝ่ายขายดูข้อมูลสินค้าได้อย่างเดียว ไม่เห็นต้นทุน</Alert></div>}
      <div className="grid g4 mb12">
        <Kpi label="สินค้าทั้งหมด" icon="box" value={<>{s.db.products.length} <small>รายการ</small></>} sub={`สถานะขาย ${s.db.products.filter((p) => p.status === 'ขาย').length}`} onClick={() => { setQ(''); setCat(''); setSt('ขาย'); setSp({}); }} />
        <Kpi label="ใกล้หมด" icon="alert" value={<><span className="red">{lowStock().length}</span> <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => setSp({ low: '1' })} />
        <Kpi label="จองแล้วรวม" icon="clip" value={<>{s.db.products.reduce((a, p) => a + p.res, 0)} <small>แพ็ค</small></>} sub="รอส่งให้ลูกค้า" />
        <Kpi label="คลังชำรุด" icon="trash" value={<>{s.db.products.reduce((a, p) => a + p.dmg, 0)} <small>แพ็ค</small></>} sub="รอส่งคืน/ตัดจำหน่าย" onClick={() => nav('/claims')} />
      </div>
      <div className="card">
        <div className="card-b row wrap">
          <div className="f sp" style={{ minWidth: 220 }}><label>ค้นหา</label><input className="in" placeholder="รหัสหรือชื่อสินค้า" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="f" style={{ width: 220 }}><label>หมวดหมู่</label><select className="in" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">ทุกหมวดหมู่</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="f" style={{ width: 160 }}><label>สถานะ</label><select className="in" value={st} onChange={(e) => setSt(e.target.value)}><option value="">ทั้งหมด</option><option>ขาย</option><option>เลิกจำหน่าย</option></select></div>
          <label className="chk" style={{ alignSelf: 'end', height: 36 }}><input type="checkbox" checked={low} onChange={(e) => setSp(e.target.checked ? { low: '1' } : {})} /> เฉพาะสินค้าใกล้หมด</label>
        </div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>รหัส</th><th>ชื่อสินค้า</th><th>หมวดหมู่</th><th className="num">คงเหลือ</th><th className="num">จองแล้ว</th><th className="num">พร้อมขาย</th><th className="num">คลังชำรุด</th><th className="num">จุดสั่งซื้อ</th><th>สถานะ</th>{canEdit && <th />}</tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="click" onClick={() => nav(`/products/${p.id}/stock-card`)}>
                <td className="b">{p.id}</td>
                <td>{p.name} {p.onhand < p.rop && <Badge k="b-err">ใกล้หมด</Badge>}<div className="hint">1 แพ็ค = {p.per}{p.note && ` · ${p.note}`}</div></td>
                <td>{p.cat}</td>
                <td className={`num ${p.onhand < p.rop ? 'red b' : ''}`}>{p.onhand}</td><td className="num">{p.res}</td><td className="num b">{p.avail}</td><td className="num">{p.dmg}</td><td className="num">{p.rop}</td>
                <td><Badge k={p.status === 'ขาย' ? 'b-ok' : 'b-gray'}>{p.status}</Badge></td>
                {canEdit && <td><button className="btn sm" onClick={(e) => { e.stopPropagation(); openModal({ type: 'product', id: p.id }); }}><Icon n="edit" s={14} />แก้ไข</button></td>}
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={10}><div className="empty">ไม่พบสินค้าตามตัวกรอง</div></td></tr>}
          </tbody>
        </table></div>
        <div className="card-b hint">แสดง {list.length} จาก {s.db.products.length} รายการ · หน่วย: แพ็ค</div>
      </div>
    </>
  );
}
```

## `src/pages/admin/Members.tsx`

<sub>78 บรรทัด</sub>

```tsx
/** E-04 จัดการสมาชิกและสิทธิ์ (เจ้าของเท่านั้น) */
import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Badge, Card, PageHeader } from '../../components/ui';
import { ROLES } from '../../data/seed';
import { toast } from '../../store';
import type { Role } from '../../types';

interface Member { u: string; email: string; role: Role; active: boolean; last: string }
const MEMBERS: Member[] = [
  { u: 'khun.se', email: 'se@sm-factory.example', role: 'owner', active: true, last: 'วันนี้ 09:12' },
  { u: 'somying', email: 'somying@sm-factory.example', role: 'sales', active: true, last: 'วันนี้ 08:40' },
  { u: 'somchai', email: 'somchai@sm-factory.example', role: 'wh', active: true, last: 'เมื่อวาน 17:05' },
  { u: 'somsak', email: 'somsak@sm-factory.example', role: 'driver', active: false, last: '19 พ.ย. 2569 16:40' },
];

/** สิทธิ์ตามตำแหน่ง (ดูอย่างเดียว ตามข้อ 2.1) */
const ROLE_COLS: Role[] = ['owner', 'sales', 'wh', 'driver'];
const PERMS: [string, boolean[]][] = [
  ['ดูหน้าแรก (Dashboard)', [true, true, true, true]],
  ['ออเดอร์และเอกสารขาย', [true, true, false, false]],
  ['ออกใบกำกับภาษี/ใบเสร็จ', [true, true, false, false]],
  ['สินค้าและสต็อก', [true, true, true, false]],
  ['แก้ไขสินค้า/ต้นทุน', [true, false, false, false]],
  ['รับสินค้าเข้าคลัง', [true, false, true, false]],
  ['จัดส่งหน้างาน (มือถือ)', [false, false, false, true]],
  ['จัดการสมาชิกและตั้งค่าระบบ', [true, false, false, false]],
];

export default function Members() {
  const [tab, setTab] = useState<'users' | 'perm'>('users');

  return (
    <>
      <PageHeader code="E-04" title="จัดการสมาชิกและสิทธิ์" sub="เฉพาะเจ้าของกิจการ · เพิ่ม/ระงับผู้ใช้ และดูสิทธิ์ตามตำแหน่ง"
        actions={<button className="btn pri" onClick={() => toast('เปิดฟอร์มเพิ่มสมาชิก · ระบบจะส่งอีเมลเชิญให้ตั้งรหัสผ่านครั้งแรก')}><Icon n="plus" s={16} />เพิ่มสมาชิก</button>} />
      <div className="tabs">
        <button className={`tab ${tab === 'users' ? 'on' : ''}`} onClick={() => setTab('users')}>รายชื่อสมาชิก <span className="cnt">{MEMBERS.length}</span></button>
        <button className={`tab ${tab === 'perm' ? 'on' : ''}`} onClick={() => setTab('perm')}>สิทธิ์ตามตำแหน่ง</button>
      </div>

      {tab === 'users' ? (
        <Card body={false}>
          <table className="t">
            <thead><tr><th>ชื่อ</th><th>อีเมล</th><th>ตำแหน่ง</th><th>สถานะ</th><th>เข้าใช้ล่าสุด</th><th></th></tr></thead>
            <tbody>{MEMBERS.map((m) => (
              <tr key={m.u}>
                <td><div className="row"><span className="avatar">{ROLES[m.role].av}</span><div><b>{ROLES[m.role].name}</b><div className="hint">{m.u}</div></div></div></td>
                <td>{m.email}</td>
                <td>{ROLES[m.role].title}</td>
                <td>{m.active ? <Badge k="b-ok">ใช้งาน</Badge> : <Badge k="b-gray">ระงับ</Badge>}</td>
                <td className="sub">{m.last}</td>
                <td><div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                  <button className="btn sm" onClick={() => toast(`ส่งลิงก์ตั้งรหัสผ่านใหม่ให้ ${ROLES[m.role].name} แล้ว`)}>รีเซ็ตรหัสผ่าน</button>
                  <button className="btn sm danger" onClick={() => toast(`${m.active ? 'ระงับ' : 'เปิดใช้งาน'}บัญชี ${ROLES[m.role].name} แล้ว`)}>{m.active ? 'ระงับ' : 'เปิดใช้งาน'}</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
          <div className="card-b hint">ทั้งหมด {MEMBERS.length} คน · เพิ่มสมาชิกแล้วระบบจะส่งอีเมลเชิญให้ตั้งรหัสผ่านครั้งแรก</div>
        </Card>
      ) : (
        <Card title={<><Icon n="lock" />สิทธิ์การเข้าถึงตามตำแหน่ง (ดูอย่างเดียว)</>} body={false}>
          <div className="tbl-wrap"><table className="t">
            <thead><tr><th>ความสามารถ</th>{ROLE_COLS.map((r) => <th key={r} className="num" style={{ textAlign: 'center' }}>{ROLES[r].short}</th>)}</tr></thead>
            <tbody>{PERMS.map(([label, cells]) => (
              <tr key={label}>
                <td>{label}</td>
                {cells.map((ok, i) => <td key={i} style={{ textAlign: 'center', color: ok ? 'var(--ok)' : '#D4D4D4' }}>{ok ? <Icon n="tick" s={16} /> : '—'}</td>)}
              </tr>
            ))}</tbody>
          </table></div>
          <div className="card-b hint">สิทธิ์กำหนดตามตำแหน่ง (ข้อ 2.1) · แก้ไขได้เมื่อเชื่อมหลังบ้านจริง</div>
        </Card>
      )}
    </>
  );
}
```

## `src/pages/reports/SalesReport.tsx`

<sub>129 บรรทัด</sub>

```tsx
/** D-01 รายงานการขาย (รายเดือน / รายปี) */
import { useMemo, useState } from 'react';
import { AreaChart } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { Card, Kpi, PageHeader, Seg } from '../../components/ui';
import { MONTH12, REPORT_YEARS, SALES_BY_YEAR } from '../../data/reports';
import { exportXlsx } from '../../lib/excel';
import { fi, fmt, r2 } from '../../lib/format';
import { toast } from '../../store';

export default function SalesReport() {
  const [year, setYear] = useState('2569');
  const [month, setMonth] = useState<'all' | number>('all');
  const [series, setSeries] = useState<'sales' | 'orders'>('sales');

  const rows = SALES_BY_YEAR[year];
  const prev = SALES_BY_YEAR[String(+year - 1)];
  const active = rows.filter((r) => r.sales > 0 || r.orders > 0); // เดือนที่มียอด (ตัดเดือนอนาคต)

  const totalSales = active.reduce((a, r) => a + r.sales, 0);
  const totalOrders = active.reduce((a, r) => a + r.orders, 0);
  const avg = totalOrders ? r2(totalSales / totalOrders) : 0;
  const prevTotal = prev ? prev.reduce((a, r) => a + r.sales, 0) : 0;
  const yoy = prevTotal ? r2(((totalSales - prevTotal) / prevTotal) * 100) : 0;
  const best = active.reduce((a, r) => (r.sales > a.sales ? r : a), active[0] ?? { m: 0, sales: 0, orders: 0 });

  const chart = useMemo(() => {
    const labels = active.map((r) => MONTH12[r.m]);
    const data = active.map((r) => (series === 'sales' ? r.sales : r.orders));
    return { labels, data };
  }, [active, series]);

  const shown = month === 'all' ? rows : rows.filter((r) => r.m === month);

  const onExport = () => {
    const cols = [
      { key: 'month', label: 'เดือน', width: 14 },
      { key: 'sales', label: 'ยอดขาย (บาท)', width: 16 },
      { key: 'orders', label: 'จำนวนออเดอร์', width: 14 },
      { key: 'avg', label: 'เฉลี่ย/ออเดอร์', width: 14 },
      ...(prev ? [{ key: 'prev', label: `ยอดขายปี ${+year - 1}`, width: 16 }, { key: 'pct', label: 'เทียบ % (YoY)', width: 13 }] : []),
    ];
    const body = shown.map((r) => {
      const pv = prev ? prev.find((x) => x.m === r.m)?.sales ?? 0 : 0;
      const future = r.sales === 0 && r.orders === 0;
      return {
        month: `${MONTH12[r.m]} ${year}`,
        sales: future ? '' : r.sales,
        orders: future ? '' : r.orders,
        avg: future || !r.orders ? '' : r2(r.sales / r.orders),
        prev: pv || '',
        pct: future || !pv ? '' : r2(((r.sales - pv) / pv) * 100),
      };
    });
    if (month === 'all') body.push({ month: 'รวมทั้งปี', sales: totalSales, orders: totalOrders, avg, prev: prevTotal || '', pct: prev ? yoy : '' });
    exportXlsx(`รายงานการขาย_${year}.xlsx`, [{
      name: `ยอดขาย ${year}`, cols, rows: body,
      title: `รายงานการขาย ปี ${year}`,
      meta: [`ช่วง: ${month === 'all' ? 'ทั้งปี (12 เดือน)' : `${MONTH12[month as number]} ${year}`} · หน่วยยอดขาย: บาท (ไม่รวม VAT)`, 'โรงงานทรัพย์มั่งคั่ง'],
    }]);
    toast(`ส่งออก Excel แล้ว: รายงานการขาย_${year}.xlsx`);
  };

  return (
    <>
      <PageHeader code="D-01" title="รายงานการขาย" sub="สรุปยอดขายและจำนวนออเดอร์ รายเดือน/รายปี · หน่วยยอดขาย: บาท (ไม่รวม VAT)"
        actions={<>
          <button className="btn" onClick={onExport}><Icon n="download" s={16} />ส่งออก Excel</button>
          <button className="btn" onClick={() => toast('เตรียมพิมพ์รายงานการขาย ' + year)}><Icon n="printer" s={16} />พิมพ์</button>
        </>} />

      <div className="card mb12"><div className="card-b row wrap">
        <div className="f" style={{ width: 160 }}><label>ปี (พ.ศ.)</label>
          <select className="in" value={year} onChange={(e) => setYear(e.target.value)}>{REPORT_YEARS.map((y) => <option key={y}>{y}</option>)}</select></div>
        <div className="f" style={{ width: 200 }}><label>เดือน</label>
          <select className="in" value={String(month)} onChange={(e) => setMonth(e.target.value === 'all' ? 'all' : +e.target.value)}>
            <option value="all">ทั้งปี (12 เดือน)</option>
            {MONTH12.map((lbl, i) => <option key={i} value={i}>{lbl} {year}</option>)}
          </select></div>
        <div className="hint" style={{ alignSelf: 'end', paddingBottom: 8 }}>แสดงข้อมูลปี {year}{prev ? ` เทียบปี ${+year - 1}` : ''}</div>
      </div></div>

      <div className="grid g4 mb12">
        <Kpi dark label={`ยอดขายรวมปี ${year}`} icon="chart" value={fmt(totalSales)} sub={prev ? <><span className={yoy >= 0 ? 'up' : 'down'}>{yoy >= 0 ? '↑' : '↓'} {Math.abs(yoy)}%</span> เทียบปี {+year - 1}</> : 'ไม่มีข้อมูลปีก่อน'} />
        <Kpi label="จำนวนออเดอร์" icon="doc" value={<>{fi(totalOrders)} <small>ออเดอร์</small></>} sub={`${active.length} เดือนที่มียอดขาย`} />
        <Kpi label="เฉลี่ยต่อออเดอร์" icon="cash" value={fmt(avg)} sub="ยอดขาย ÷ จำนวนออเดอร์" />
        <Kpi label="เดือนที่ขายดีที่สุด" icon="check" value={best ? MONTH12[best.m] : '–'} sub={best ? `${fmt(best.sales)} บาท` : '–'} />
      </div>

      <div className="card mb12">
        <div className="card-h"><h3><Icon n="chart" />แนวโน้มรายเดือน · ปี {year}</h3>
          <div className="r"><Seg value={series} onChange={setSeries} options={[['sales', 'ยอดขาย'], ['orders', 'ออเดอร์']]} /></div></div>
        <div className="card-b">
          {chart.data.length > 1
            ? <AreaChart key={series + year} labels={chart.labels} data={chart.data} label={`กราฟ${series === 'sales' ? 'ยอดขาย' : 'จำนวนออเดอร์'}รายเดือน ปี ${year}`} unit={series === 'sales' ? 'บาท' : 'ออเดอร์'} money={series === 'sales'} />
            : <div className="empty">ยังมีข้อมูลไม่พอสำหรับวาดกราฟ</div>}
        </div>
      </div>

      <Card title={<><Icon n="doc" />ตารางยอดขายรายเดือน</>} body={false}>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>เดือน</th><th className="num">ยอดขาย (บาท)</th><th className="num">จำนวนออเดอร์</th><th className="num">เฉลี่ย/ออเดอร์</th>{prev && <th className="num">ปีก่อน</th>}{prev && <th className="num">เทียบ %</th>}</tr></thead>
          <tbody>
            {shown.map((r) => {
              const pv = prev ? prev.find((x) => x.m === r.m)?.sales ?? 0 : 0;
              const pct = pv ? r2(((r.sales - pv) / pv) * 100) : 0;
              const a = r.orders ? r2(r.sales / r.orders) : 0;
              const future = r.sales === 0 && r.orders === 0;
              return (
                <tr key={r.m}>
                  <td className="b">{MONTH12[r.m]} {year}</td>
                  <td className="num">{future ? <span className="hint">ยังไม่สิ้นงวด</span> : fmt(r.sales)}</td>
                  <td className="num">{future ? '–' : fi(r.orders)}</td>
                  <td className="num">{future ? '–' : fmt(a)}</td>
                  {prev && <td className="num hint">{fmt(pv)}</td>}
                  {prev && <td className={`num ${pct >= 0 ? 'up' : 'down'}`}>{future ? '–' : `${pct >= 0 ? '↑' : '↓'} ${Math.abs(pct)}%`}</td>}
                </tr>
              );
            })}
          </tbody>
          {month === 'all' && (
            <tfoot><tr className="sum"><td className="b">รวมทั้งปี</td><td className="num b">{fmt(totalSales)}</td><td className="num b">{fi(totalOrders)}</td><td className="num b">{fmt(avg)}</td>{prev && <td className="num hint">{fmt(prevTotal)}</td>}{prev && <td className={`num b ${yoy >= 0 ? 'up' : 'down'}`}>{yoy >= 0 ? '↑' : '↓'} {Math.abs(yoy)}%</td>}</tr></tfoot>
          )}
        </table></div>
        <div className="card-b hint">* ยอดขายไม่รวมภาษีมูลค่าเพิ่ม · เดือน ธ.ค. {year} ยังไม่สิ้นงวด (ข้อมูลสาธิต)</div>
      </Card>
    </>
  );
}
```

## `src/pages/reports/StockReport.tsx`

<sub>112 บรรทัด</sub>

```tsx
/** D-02 รายงานสินค้าในสต็อก (snapshot ณ วันที่ปัจจุบัน) */
import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Kpi, PageHeader } from '../../components/ui';
import { exportXlsx } from '../../lib/excel';
import { fi, fmt, r2, TODAY } from '../../lib/format';
import { toast, useApp } from '../../store';

export default function StockReport() {
  const s = useApp();
  const [cat, setCat] = useState('');
  const [st, setSt] = useState('');
  const [low, setLow] = useState(false);
  const canCost = s.role === 'owner'; // เฉพาะเจ้าของเห็นต้นทุน/มูลค่าคงคลัง

  const cats = [...new Set(s.db.products.map((p) => p.cat))];
  const list = s.db.products.filter((p) => (!cat || p.cat === cat) && (!st || p.status === st) && (!low || p.onhand < p.rop));

  const all = s.db.products;
  const totalOnhand = all.reduce((a, p) => a + p.onhand, 0);
  const totalRes = all.reduce((a, p) => a + p.res, 0);
  const totalDmg = all.reduce((a, p) => a + p.dmg, 0);
  const lowN = all.filter((p) => p.onhand < p.rop && p.status === 'ขาย').length;
  const stockValue = all.reduce((a, p) => a + p.onhand * p.cost, 0);

  const sumOnhand = list.reduce((a, p) => a + p.onhand, 0);
  const sumRes = list.reduce((a, p) => a + p.res, 0);
  const sumAvail = list.reduce((a, p) => a + p.avail, 0);
  const sumDmg = list.reduce((a, p) => a + p.dmg, 0);
  const sumValue = list.reduce((a, p) => a + p.onhand * p.cost, 0);

  const onExport = () => {
    const cols = [
      { key: 'id', label: 'รหัส', width: 10 }, { key: 'name', label: 'ชื่อสินค้า', width: 34 },
      { key: 'per', label: 'หน่วยนับ (ต่อแพ็ค)', width: 16 }, { key: 'cat', label: 'หมวดหมู่', width: 22 },
      { key: 'onhand', label: 'คงเหลือ', width: 10 }, { key: 'res', label: 'จองแล้ว', width: 10 },
      { key: 'avail', label: 'พร้อมขาย', width: 10 }, { key: 'dmg', label: 'ชำรุด', width: 9 },
      { key: 'rop', label: 'จุดสั่งซื้อ', width: 11 },
      ...(canCost ? [{ key: 'cost', label: 'ต้นทุน/แพ็ค', width: 13 }, { key: 'value', label: 'มูลค่าคงคลัง', width: 15 }] : []),
      { key: 'status', label: 'สถานะ', width: 12 },
    ];
    const body: Record<string, unknown>[] = list.map((p) => ({
      id: p.id, name: p.name, per: p.per, cat: p.cat, onhand: p.onhand, res: p.res, avail: p.avail,
      dmg: p.dmg, rop: p.rop, cost: p.cost, value: r2(p.onhand * p.cost), status: p.status,
    }));
    body.push({ id: '', name: `รวม ${list.length} รายการ`, per: '', cat: '', onhand: sumOnhand, res: sumRes, avail: sumAvail, dmg: sumDmg, rop: '', cost: '', value: canCost ? r2(sumValue) : '', status: '' });
    exportXlsx('รายงานสินค้าในสต็อก_221169.xlsx', [{
      name: 'สินค้าในสต็อก', cols, rows: body,
      title: 'รายงานสินค้าในสต็อก',
      meta: [`ณ วันที่ ${TODAY} · หน่วย: แพ็ค${canCost ? ' · มูลค่าคงคลัง = ต้นทุน × คงเหลือ' : ' (ไม่แสดงต้นทุน)'}`, 'โรงงานทรัพย์มั่งคั่ง'],
    }]);
    toast('ส่งออก Excel แล้ว: รายงานสินค้าในสต็อก_221169.xlsx');
  };

  return (
    <>
      <PageHeader code="D-02" title="รายงานสินค้าในสต็อก" sub={`ภาพรวมสินค้าคงคลัง ณ วันที่ ${TODAY} · หน่วย: แพ็ค`}
        actions={<>
          <button className="btn" onClick={onExport}><Icon n="download" s={16} />ส่งออก Excel</button>
          <button className="btn" onClick={() => toast('เตรียมพิมพ์รายงานสินค้าในสต็อก')}><Icon n="printer" s={16} />พิมพ์</button>
        </>} />

      {!canCost && <div className="mb12"><Alert k="info">ตำแหน่งของคุณดูรายงานสต็อกได้ แต่ไม่เห็นต้นทุนและมูลค่าคงคลัง</Alert></div>}

      <div className={`grid ${canCost ? 'g5' : 'g4'} mb12`}>
        <Kpi dark label="สินค้าทั้งหมด" icon="box" value={<>{all.length} <small>รายการ</small></>} sub={`สถานะขาย ${all.filter((p) => p.status === 'ขาย').length} รายการ`} />
        <Kpi label="คงเหลือรวม" icon="inbox" value={<>{fi(totalOnhand)} <small>แพ็ค</small></>} sub={`จองแล้ว ${fi(totalRes)} แพ็ค`} />
        <Kpi label="สินค้าใกล้หมด" icon="alert" value={<><span className="red">{lowN}</span> <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => setLow(true)} />
        <Kpi label="คลังชำรุด" icon="trash" value={<>{fi(totalDmg)} <small>แพ็ค</small></>} sub="รอส่งคืน/ตัดจำหน่าย" />
        {canCost && <Kpi label="มูลค่าคงคลัง" icon="cash" value={fmt(stockValue)} sub="ตามต้นทุน (บาท)" />}
      </div>

      <div className="card">
        <div className="card-b row wrap">
          <div className="f" style={{ width: 220 }}><label>หมวดหมู่</label>
            <select className="in" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">ทุกหมวดหมู่</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="f" style={{ width: 160 }}><label>สถานะ</label>
            <select className="in" value={st} onChange={(e) => setSt(e.target.value)}><option value="">ทั้งหมด</option><option>ขาย</option><option>เลิกจำหน่าย</option></select></div>
          <label className="chk" style={{ alignSelf: 'end', height: 36 }}><input type="checkbox" checked={low} onChange={(e) => setLow(e.target.checked)} /> เฉพาะสินค้าใกล้หมด</label>
        </div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr>
            <th>รหัส</th><th>ชื่อสินค้า</th><th>หมวดหมู่</th>
            <th className="num">คงเหลือ</th><th className="num">จองแล้ว</th><th className="num">พร้อมขาย</th><th className="num">ชำรุด</th><th className="num">จุดสั่งซื้อ</th>
            {canCost && <th className="num">ต้นทุน/แพ็ค</th>}{canCost && <th className="num">มูลค่าคงคลัง</th>}<th>สถานะ</th>
          </tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td className="b">{p.id}</td>
                <td>{p.name} {p.onhand < p.rop && <Badge k="b-err">ใกล้หมด</Badge>}<div className="hint">1 แพ็ค = {p.per}</div></td>
                <td>{p.cat}</td>
                <td className={`num ${p.onhand < p.rop ? 'red b' : ''}`}>{p.onhand}</td>
                <td className="num">{p.res}</td><td className="num b">{p.avail}</td><td className="num">{p.dmg}</td><td className="num">{p.rop}</td>
                {canCost && <td className="num">{fmt(p.cost)}</td>}
                {canCost && <td className="num">{fmt(p.onhand * p.cost)}</td>}
                <td><Badge k={p.status === 'ขาย' ? 'b-ok' : 'b-gray'}>{p.status}</Badge></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={canCost ? 11 : 9}><div className="empty">ไม่พบสินค้าตามตัวกรอง</div></td></tr>}
          </tbody>
          <tfoot><tr>
            <td className="b" colSpan={3}>รวม {list.length} รายการ</td>
            <td className="num">{fi(sumOnhand)}</td><td className="num">{fi(sumRes)}</td><td className="num">{fi(sumAvail)}</td><td className="num">{fi(sumDmg)}</td><td />
            {canCost && <td />}{canCost && <td className="num">{fmt(sumValue)}</td>}<td />
          </tr></tfoot>
        </table></div>
        <div className="card-b hint">แสดง {list.length} จาก {all.length} รายการ · หน่วย: แพ็ค{canCost ? ' · มูลค่าคงคลังคำนวณจากต้นทุน × คงเหลือ' : ''}</div>
      </div>
    </>
  );
}
```

## `src/pages/reports/StockMovement.tsx`

<sub>129 บรรทัด</sub>

```tsx
/** D-03 รายงานความเคลื่อนไหวสต็อก (Stock movement) รายเดือน */
import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Badge, Card, Kpi, PageHeader } from '../../components/ui';
import { MOVE_MONTHS, STOCK_MOVES, STOCK_OPENING } from '../../data/reports';
import { exportXlsx } from '../../lib/excel';
import { fi } from '../../lib/format';
import { P, toast, useApp } from '../../store';

const TYPE_BADGE: Record<string, string> = {
  'รับเข้า': 'b-ok', 'จ่ายออก': 'b-info', 'ส่งคืน': 'b-warn', 'ปรับปรุง': 'b-gray', 'ชำรุด': 'b-err',
};

export default function StockMovement() {
  const s = useApp();
  const [mk, setMk] = useState(MOVE_MONTHS[0].key);
  const monthLabel = MOVE_MONTHS.find((m) => m.key === mk)!.label;
  const moves = STOCK_MOVES[mk] ?? [];
  const opening = STOCK_OPENING[mk] ?? {};

  // สรุปต่อสินค้า: ยกมา + รับเข้า − จ่ายออก ± ปรับ/ชำรุด = คงเหลือ
  const pids = [...new Set([...Object.keys(opening), ...moves.map((m) => m.pid)])];
  const perProduct = pids.map((pid) => {
    const open = opening[pid] ?? 0;
    const ms = moves.filter((m) => m.pid === pid);
    const inQty = ms.filter((m) => m.qty > 0).reduce((a, m) => a + m.qty, 0);
    const outQty = ms.filter((m) => m.qty < 0 && m.type === 'จ่ายออก').reduce((a, m) => a + -m.qty, 0);
    const other = ms.filter((m) => m.type === 'ชำรุด' || m.type === 'ปรับปรุง' || m.type === 'ส่งคืน').reduce((a, m) => a + m.qty, 0);
    return { pid, open, inQty, outQty, other, close: open + inQty - outQty + other };
  }).filter((r) => r.open !== 0 || r.inQty || r.outQty || r.other);

  const totIn = moves.filter((m) => m.qty > 0).reduce((a, m) => a + m.qty, 0);
  const totOut = moves.filter((m) => m.qty < 0 && m.type === 'จ่ายออก').reduce((a, m) => a + -m.qty, 0);
  const totDmg = moves.filter((m) => m.type === 'ชำรุด').reduce((a, m) => a + -m.qty, 0);
  const pName = (id: string) => s.db.products.find((p) => p.id === id)?.name ?? P(id)?.name ?? id;

  const onExport = () => {
    const meta = [`เดือน: ${monthLabel} · หน่วย: แพ็ค · + รับเข้า/ปรับเพิ่ม, − จ่ายออก/ชำรุด/ปรับลด`, 'โรงงานทรัพย์มั่งคั่ง'];
    const summary = {
      name: `สรุปต่อสินค้า`,
      title: `รายงานความเคลื่อนไหวสต็อก (สรุปต่อสินค้า) · ${monthLabel}`,
      meta,
      cols: [
        { key: 'id', label: 'รหัส', width: 10 }, { key: 'name', label: 'สินค้า', width: 34 },
        { key: 'open', label: 'ยกมา', width: 10 }, { key: 'in', label: 'รับเข้า', width: 10 },
        { key: 'out', label: 'จ่ายออก', width: 10 }, { key: 'other', label: 'ปรับ/ชำรุด', width: 12 },
        { key: 'close', label: 'คงเหลือ', width: 10 },
      ],
      rows: [
        ...perProduct.map((r) => ({ id: r.pid, name: pName(r.pid), open: r.open, in: r.inQty, out: r.outQty, other: r.other, close: r.close })),
        { id: '', name: 'รวม', open: '', in: totIn, out: totOut, other: -totDmg, close: '' } as Record<string, unknown>,
      ],
    };
    const ledger = {
      name: `รายการเคลื่อนไหว`,
      title: `รายงานความเคลื่อนไหวสต็อก (รายการทั้งหมด) · ${monthLabel}`,
      meta,
      cols: [
        { key: 'date', label: 'วันที่', width: 14 }, { key: 'doc', label: 'เลขที่เอกสาร', width: 18 },
        { key: 'id', label: 'รหัสสินค้า', width: 11 }, { key: 'name', label: 'สินค้า', width: 34 },
        { key: 'type', label: 'ประเภท', width: 12 }, { key: 'qty', label: 'จำนวน (แพ็ค)', width: 13 },
      ],
      rows: moves.map((m) => ({ date: m.date, doc: m.doc, id: m.pid, name: pName(m.pid), type: m.type, qty: m.qty })),
    };
    exportXlsx(`Stock_movement_${mk}.xlsx`, [summary, ledger]);
    toast(`ส่งออก Excel แล้ว: Stock_movement_${mk}.xlsx`);
  };

  return (
    <>
      <PageHeader code="D-03" title="รายงานความเคลื่อนไหวสต็อก" sub="สรุปการรับเข้า–จ่ายออก–ปรับปรุง ของสินค้าแต่ละเดือน (Stock movement) · หน่วย: แพ็ค"
        actions={<>
          <button className="btn" onClick={onExport}><Icon n="download" s={16} />ส่งออก Excel</button>
          <button className="btn" onClick={() => toast('เตรียมพิมพ์รายงานความเคลื่อนไหวสต็อก ' + monthLabel)}><Icon n="printer" s={16} />พิมพ์</button>
        </>} />

      <div className="card mb12"><div className="card-b row wrap">
        <div className="f" style={{ width: 240 }}><label>เดือน</label>
          <select className="in" value={mk} onChange={(e) => setMk(e.target.value)}>{MOVE_MONTHS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}</select></div>
        <div className="hint" style={{ alignSelf: 'end', paddingBottom: 8 }}>รายการเคลื่อนไหวทั้งหมด {moves.length} รายการในเดือนนี้</div>
      </div></div>

      <div className="grid g4 mb12">
        <Kpi dark label="รับเข้ารวม" icon="inbox" value={<>{fi(totIn)} <small>แพ็ค</small></>} sub="ใบรับสินค้า (GR)" />
        <Kpi label="จ่ายออกรวม" icon="truck" value={<>{fi(totOut)} <small>แพ็ค</small></>} sub="ส่งสินค้า (DN)" />
        <Kpi label="ชำรุด/ตัดออก" icon="trash" value={<><span className="red">{fi(totDmg)}</span> <small>แพ็ค</small></>} sub="เคลมชำรุด" />
        <Kpi label="รายการเคลื่อนไหว" icon="history" value={<>{moves.length} <small>รายการ</small></>} sub={monthLabel} />
      </div>

      <Card title={<><Icon n="box" />สรุปต่อสินค้า · {monthLabel}</>} body={false} className="mb12">
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>รหัส</th><th>สินค้า</th><th className="num">ยกมา</th><th className="num">รับเข้า</th><th className="num">จ่ายออก</th><th className="num">ปรับ/ชำรุด</th><th className="num">คงเหลือ</th></tr></thead>
          <tbody>
            {perProduct.map((r) => (
              <tr key={r.pid}>
                <td className="b">{r.pid}</td><td>{pName(r.pid)}</td>
                <td className="num">{fi(r.open)}</td>
                <td className="num green">{r.inQty ? '+' + fi(r.inQty) : '–'}</td>
                <td className="num">{r.outQty ? '−' + fi(r.outQty) : '–'}</td>
                <td className={`num ${r.other < 0 ? 'red' : ''}`}>{r.other ? (r.other > 0 ? '+' : '−') + fi(Math.abs(r.other)) : '–'}</td>
                <td className="num b">{fi(r.close)}</td>
              </tr>
            ))}
            {perProduct.length === 0 && <tr><td colSpan={7}><div className="empty">ไม่มีความเคลื่อนไหวในเดือนนี้</div></td></tr>}
          </tbody>
          <tfoot><tr><td className="b" colSpan={3}>รวม</td><td className="num green">+{fi(totIn)}</td><td className="num">−{fi(totOut)}</td><td className="num red">−{fi(totDmg)}</td><td /></tr></tfoot>
        </table></div>
      </Card>

      <Card title={<><Icon n="history" />รายการเคลื่อนไหวทั้งหมด · {monthLabel}</>} body={false}>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>วันที่</th><th>เลขที่เอกสาร</th><th>สินค้า</th><th>ประเภท</th><th className="num">จำนวน (แพ็ค)</th></tr></thead>
          <tbody>
            {moves.map((m, i) => (
              <tr key={i}>
                <td>{m.date}</td><td className="b">{m.doc}</td>
                <td>{pName(m.pid)} <span className="hint">({m.pid})</span></td>
                <td><Badge k={TYPE_BADGE[m.type] ?? 'b-gray'}>{m.type}</Badge></td>
                <td className={`num b ${m.qty < 0 ? 'red' : 'green'}`}>{m.qty > 0 ? '+' : '−'}{fi(Math.abs(m.qty))}</td>
              </tr>
            ))}
            {moves.length === 0 && <tr><td colSpan={5}><div className="empty">ไม่มีรายการเคลื่อนไหว</div></td></tr>}
          </tbody>
        </table></div>
        <div className="card-b hint">+ = รับเข้า/ปรับเพิ่ม · − = จ่ายออก/ชำรุด/ปรับลด · ข้อมูลสาธิต (เมื่อมีหลังบ้านจริงจะดึงจากตารางความเคลื่อนไหวสต็อก)</div>
      </Card>
    </>
  );
}
```

## `src/styles.css`

<sub>341 บรรทัด</sub>

```css
/* ธีม "Quantro-style": แถบเมนู/แถบบนสีเข้ม + แผงเนื้อหาสีขาวมุมโค้ง + สีเน้นส้ม-เหลือง
   สีป้ายสถานะออเดอร์ (s-*) ยังคงตามข้อ 8.2 ของสเปก */
:root{
  --ink:#0E0E0E; --ink-2:#161616; --ink-3:#1F1F1F; --ink-4:#2A2A2A; --ink-line:#262626;
  --on-ink:#F5F5F5; --on-ink-2:#A3A3A3;
  --accent:#F97316; --accent-2:#FB923C; --amber:#FBBF24; --accent-50:#FFF4EA; --accent-100:#FFEDD5;
  --primary:#C2410C;            /* สีส้มเข้มสำหรับตัวอักษร/ลิงก์ (contrast ผ่าน AA) */
  --bg:#F5F5F4; --surface:#fff; --card:#FAFAFA; --border:#ECECEC; --border-2:#DADADA;
  --text:#111111; --text-2:#3F3F46; --muted:#737373;
  --ok:#15803D; --ok-bg:#DCFCE7; --warn:#B45309; --warn-bg:#FEF3C7; --err:#DC2626; --err-bg:#FEE2E2;
  --radius:14px; --shadow:0 1px 2px rgba(0,0,0,.04);
}
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{font-family:'Inter','Noto Sans Thai','Sarabun',system-ui,sans-serif;font-size:14.5px;color:var(--text);background:var(--ink);line-height:1.5;-webkit-font-smoothing:antialiased}
button,input,select,textarea{font:inherit;color:inherit}
a{color:var(--primary);cursor:pointer}
.num{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.muted{color:var(--muted)}.hint{font-size:12.5px;color:var(--muted)}.center{text-align:center}
.row{display:flex;gap:10px;align-items:center}.between{justify-content:space-between}.wrap{flex-wrap:wrap}.sp{flex:1}
.mt8{margin-top:8px}.mt12{margin-top:12px}.mt16{margin-top:16px}.mb12{margin-bottom:14px}
.red{color:var(--err)}.green{color:var(--ok)}.b{font-weight:700}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* ---------- Mockup toolbar ---------- */
#mk{position:sticky;top:0;z-index:60;height:44px;background:#000;color:#A3A3A3;display:flex;align-items:center;gap:14px;padding:0 14px;font-size:13px;white-space:nowrap;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--ink-line)}
#mk .tag{background:var(--amber);color:#111;font-weight:800;padding:1px 8px;border-radius:5px;letter-spacing:.04em}
#mk .grp{display:flex;align-items:center;gap:6px}
#mk .pill{background:transparent;border:1px solid #333;color:#D4D4D4;border-radius:999px;padding:2px 10px;cursor:pointer;font-size:13px}
#mk .pill:hover{border-color:#555}
#mk .pill.on{background:var(--accent);color:#111;border-color:var(--accent);font-weight:700}
#mk select{background:#171717;border:1px solid #333;color:#E5E5E5;border-radius:8px;padding:2px 6px;max-width:320px;font-size:13px}
#mk .cur{margin-left:auto;color:#737373}#mk .cur b{color:#fff;margin-right:4px}

/* ---------- Shell (A-04) ---------- */
.shell{display:grid;grid-template-columns:240px 1fr;height:calc(100vh - 44px);background:var(--ink)}
.side{display:flex;flex-direction:column;min-height:0;color:var(--on-ink);padding:0 12px}
.brand{display:flex;gap:10px;align-items:center;padding:18px 8px 20px}
.logo{width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,var(--amber),var(--accent));color:#111;display:grid;place-items:center;font-weight:800;font-size:14px;flex:none}
.brand b{font-size:15px;line-height:1.25;display:block;color:#fff;font-weight:700}.brand small{color:var(--on-ink-2);font-size:12px}
.nav{flex:1;overflow:auto;scrollbar-width:thin;scrollbar-color:#3a3a3a transparent;display:flex;flex-direction:column;gap:2px;padding-bottom:8px}
.nav .sec{font-size:11px;color:#6B6B6B;padding:14px 12px 4px;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.nav .div{height:1px;background:var(--ink-line);margin:10px 8px}
.nav a{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:12px;color:#BDBDBD;text-decoration:none;font-size:14px;font-weight:500}
.nav a:hover{background:var(--ink-3);color:#fff}
.nav a.on{background:var(--ink-4);color:var(--accent-2);font-weight:600}
.nav a.on svg{background:var(--accent);color:#111;border-radius:7px;padding:3px;width:24px;height:24px;margin:-3px}
.nav a svg{flex:none}
.nav .nb{margin-left:auto;background:var(--accent);color:#111;font-size:11px;border-radius:9px;padding:0 7px;font-weight:700}
.nav .soon{margin-left:auto;width:6px;height:6px;border-radius:50%;background:#3F3F3F}
.side-foot{margin:8px 0 14px;padding:14px;border-radius:16px;background:var(--ink-3);font-size:12px;color:var(--on-ink-2)}
.side-foot .sf-ic{color:var(--amber);margin-bottom:6px}
.side-foot b{display:block;color:#fff;font-size:14px;margin-bottom:2px}
.side-foot .btn{margin-top:10px;background:var(--amber);border-color:var(--amber);color:#111;font-weight:700}
.side-foot .btn:hover{background:#F59E0B}
.main{display:flex;flex-direction:column;min-width:0;min-height:0}
.top{height:72px;display:flex;align-items:center;gap:12px;padding:0 20px 0 4px;flex:none}
.search{flex:1;max-width:460px;position:relative}
.search input{width:100%;height:44px;border:1px solid var(--ink-line);border-radius:14px;padding:0 14px 0 42px;background:var(--ink-2);color:var(--on-ink)}
.search input::placeholder{color:#6B6B6B}
.search svg{position:absolute;left:14px;top:13px;color:#8A8A8A}
.chip-dark{display:flex;align-items:center;gap:8px;height:44px;padding:0 14px;border-radius:14px;background:var(--ink-2);border:1px solid var(--ink-line);color:var(--on-ink);font-size:13px;white-space:nowrap}
.icon-btn{position:relative;width:40px;height:40px;border-radius:12px;border:0;background:transparent;display:grid;place-items:center;cursor:pointer;color:var(--text-2)}
.icon-btn:hover{background:var(--bg)}
.top .icon-btn{width:44px;height:44px;border-radius:14px;background:var(--ink-2);border:1px solid var(--ink-line);color:var(--on-ink)}
.top .icon-btn:hover{background:var(--ink-3)}
.dot{position:absolute;top:4px;right:3px;background:var(--accent);color:#111;font-size:10.5px;min-width:18px;height:18px;border-radius:9px;display:grid;place-items:center;padding:0 4px;font-weight:800}
.um{position:relative}
.user{display:flex;align-items:center;gap:10px;padding:4px 8px;border-radius:14px;cursor:pointer;border:0;background:transparent;text-align:left;color:var(--on-ink)}
.user:hover{background:var(--ink-3)}
.avatar{width:38px;height:38px;border-radius:50%;background:var(--accent-100);color:var(--primary);display:grid;place-items:center;font-weight:700;font-size:13px;flex:none}
.top .avatar{background:linear-gradient(135deg,var(--amber),var(--accent));color:#111}
.user b{display:block;font-size:14px;line-height:1.2;color:#fff}.user small{color:var(--on-ink-2);font-size:12px}
.menu-pop{position:absolute;right:0;top:52px;background:#fff;border:1px solid var(--border);border-radius:14px;box-shadow:0 16px 40px rgba(0,0,0,.25);min-width:200px;padding:6px;z-index:30}
.menu-pop a{display:flex;gap:8px;align-items:center;padding:9px 10px;border-radius:10px;text-decoration:none;color:var(--text)}
.menu-pop a:hover{background:var(--bg)}
.content{flex:1;overflow-y:auto;overflow-x:hidden;padding:26px 28px 48px;background:var(--surface);border-radius:26px;margin:0 16px 16px 0}

/* ---------- Page header ---------- */
.ph{display:flex;align-items:flex-end;gap:12px;margin-bottom:20px;flex-wrap:wrap}
.ph h1{font-size:27px;margin:0;line-height:1.25;font-weight:700;letter-spacing:-.01em}
.ph .sub{color:var(--muted);font-size:14.5px;margin-top:2px}
.ph .act{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.code{display:inline-block;font-size:10.5px;font-weight:700;color:var(--muted);background:var(--bg);border-radius:6px;padding:0 7px;vertical-align:middle;margin-right:8px;line-height:20px;letter-spacing:.02em}
.crumb{font-size:13px;color:var(--muted);margin-bottom:2px}.crumb a{text-decoration:none}

/* ---------- Buttons ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px;padding:0 16px;border-radius:12px;border:1px solid var(--border-2);background:#fff;cursor:pointer;font-weight:600;font-size:14px;white-space:nowrap;text-decoration:none;color:var(--text)}
.btn:hover{background:var(--bg)}
.btn.pri{background:var(--ink);border-color:var(--ink);color:var(--accent-2)}
.btn.pri:hover{background:#262626}
.btn.danger{color:var(--err);border-color:#FCA5A5;background:#fff}.btn.danger:hover{background:var(--err-bg)}
.btn.danger-solid{background:var(--err);color:#fff;border-color:var(--err)}
.btn.ghost{border-color:transparent;background:transparent}.btn.ghost:hover{background:var(--bg)}
.btn.sm{height:32px;padding:0 12px;font-size:13px;border-radius:10px}
.btn.lg{height:50px;font-size:16px;border-radius:14px}
.btn.block{width:100%}
.btn[disabled]{opacity:.45;cursor:not-allowed}

/* ---------- Cards, grid, tables ---------- */
.card{background:var(--surface);border:1px solid var(--border);border-radius:20px;box-shadow:var(--shadow)}
.card-h{display:flex;align-items:center;gap:10px;padding:16px 20px 10px;min-height:56px}
.card-h h3{margin:0;font-size:16.5px;font-weight:700;display:flex;align-items:center;gap:8px}
.card-h .r{margin-left:auto;display:flex;gap:8px;align-items:center}
.card-h .r a{text-decoration:none;font-weight:600;color:var(--text);font-size:13.5px}
.card-b{padding:10px 20px 18px}
.grid{display:grid;gap:18px}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.g3{grid-template-columns:repeat(3,minmax(0,1fr))}.g4{grid-template-columns:repeat(4,minmax(0,1fr))}.g5{grid-template-columns:repeat(5,minmax(0,1fr))}
.g21{grid-template-columns:minmax(0,1.75fr) minmax(0,1fr)}
table.t{width:100%;border-collapse:collapse;font-size:14px}
.t th{text-align:left;font-weight:500;color:var(--muted);font-size:12.5px;padding:10px 14px;border-bottom:1px solid var(--border);white-space:nowrap;background:transparent}
.t td{padding:11px 14px;border-bottom:1px solid #F2F2F2;vertical-align:middle}
.t tbody tr:last-child td{border-bottom:0}
.t tr.click{cursor:pointer}.t tr.click:hover td{background:#FAFAF9}
.t th.num,.t td.num{text-align:right}
.t tfoot td{font-weight:700;background:#FAFAF9;border-top:1px solid var(--border)}
.t .in{height:36px}
.t td.sub{color:var(--muted);font-size:12.5px}
.tbl-wrap{overflow-x:auto}

/* ---------- Badges (8.2) ---------- */
.badge{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;padding:0 10px;line-height:24px;border-radius:999px;white-space:nowrap;border:1px solid transparent}
.s-quote{color:#475569;border-color:#475569;background:#fff}
.s-expired{color:#B91C1C;background:#FEE2E2}
.s-pending{color:#B45309;background:#FEF3C7}
.s-ready{color:#1D4ED8;background:#DBEAFE}
.s-partial{color:#C2410C;background:#FFEDD5}
.s-comp{color:#7E22CE;background:#F3E8FF}
.s-closed{color:#15803D;background:#DCFCE7}
.s-cancel{color:#475569;background:#F1F5F9}
.b-ok{color:var(--ok);background:var(--ok-bg)}.b-warn{color:var(--warn);background:var(--warn-bg)}.b-err{color:#B91C1C;background:var(--err-bg)}
.b-info{color:#1D4ED8;background:#DBEAFE}.b-gray{color:#525252;background:#F2F2F2}.b-purple{color:#7E22CE;background:#F3E8FF}.b-orange{color:#C2410C;background:#FFEDD5}

/* ---------- Alerts ---------- */
.alert{display:flex;gap:10px;padding:11px 14px;border-radius:12px;font-size:14px;align-items:flex-start;border:1px solid}
.alert svg{flex:none;margin-top:2px}
.alert .sp{flex:1}
.a-warn{background:#FFFBEB;border-color:#FDE68A;color:#92400E}
.a-err{background:#FEF2F2;border-color:#FECACA;color:#B91C1C}
.a-ok{background:#F0FDF4;border-color:#BBF7D0;color:#166534}
.a-info{background:#FFF7ED;border-color:#FED7AA;color:#9A3412}
.stack{display:flex;flex-direction:column;gap:10px}

/* ---------- Forms ---------- */
.f{display:flex;flex-direction:column;gap:5px;min-width:0}
.f>label,.lbl{font-size:13px;font-weight:600;color:var(--text-2)}
.req::after{content:' *';color:var(--err)}
.in{height:40px;border:1px solid var(--border-2);border-radius:12px;padding:0 12px;background:#fff;width:100%;min-width:0}
textarea.in{height:auto;padding:9px 12px;min-height:72px;resize:vertical}
.in:focus{outline:3px solid #FED7AA;outline-offset:0;border-color:var(--accent)}
.in[readonly],.in:disabled{background:#F7F7F7;color:var(--muted)}
.in.num{text-align:right}
.err-t{font-size:12.5px;color:var(--err)}
.fg{display:grid;gap:14px}
.seg{display:inline-flex;gap:4px;padding:4px;border-radius:14px;background:#F2F2F2}
.seg button{border:0;background:none;padding:0 14px;height:34px;cursor:pointer;font-size:13.5px;border-radius:10px;color:var(--text-2);font-weight:500}
.seg button.on{background:var(--ink);color:#fff;font-weight:600}
.seg button:disabled{cursor:not-allowed;opacity:.6}
.rc{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--border-2);border-radius:14px;padding:12px 14px;cursor:pointer;background:#fff;text-align:left;width:100%}
.rc.on{border-color:var(--accent);background:var(--accent-50);box-shadow:0 0 0 1px var(--accent) inset}
.rc.dis{opacity:.45;cursor:not-allowed}
.rc .rd{width:16px;height:16px;border-radius:50%;border:2px solid var(--border-2);flex:none;margin-top:3px;background:#fff}
.rc.on .rd{border:5px solid var(--accent)}
.rc b{display:block;font-size:14px}.rc small{color:var(--muted);font-size:12.5px}
.drop{border:1.5px dashed var(--border-2);border-radius:12px;padding:12px;text-align:center;color:var(--muted);font-size:13px;cursor:pointer;background:#FAFAFA;width:100%}
.drop.ok{border-style:solid;border-color:#86EFAC;background:#F0FDF4;color:var(--ok)}
.chk{display:flex;gap:8px;align-items:center;font-size:14px;cursor:pointer}
.chk input{accent-color:var(--accent);width:16px;height:16px}
.kv{display:grid;grid-template-columns:max-content 1fr;gap:6px 16px;font-size:14px;margin:0}.kv dt{color:var(--muted)}.kv dd{margin:0;font-weight:500}

/* ---------- Tabs (ปุ่มแคปซูล) ---------- */
.tabs{display:flex;gap:6px;margin-bottom:16px;overflow-x:auto;padding-bottom:2px}
.tab{padding:0 14px;height:36px;border:1px solid var(--border);background:#fff;cursor:pointer;color:var(--text-2);font-weight:500;border-radius:999px;white-space:nowrap;display:flex;gap:6px;align-items:center;font-size:13.5px}
.tab:hover{border-color:var(--border-2)}
.tab.on{background:var(--ink);border-color:var(--ink);color:#fff;font-weight:600}
.tab .cnt{background:#F2F2F2;color:var(--text-2);font-size:11.5px;border-radius:999px;padding:0 7px;line-height:18px}
.tab.on .cnt{background:var(--accent);color:#111}

/* ---------- KPI ---------- */
.kpi{position:relative;padding:18px 18px 16px;cursor:pointer;text-align:left;border:1px solid transparent;background:#F7F7F6;border-radius:20px;width:100%;overflow:hidden;min-height:150px;display:flex;flex-direction:column}
.kpi:hover{border-color:#FED7AA}
.kpi .k-ic{width:42px;height:42px;border-radius:13px;background:var(--accent-100);color:var(--accent);display:grid;place-items:center;margin-bottom:14px}
.kpi .k-l{font-size:13.5px;color:var(--text-2);font-weight:500}
.kpi .k-v{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.25;letter-spacing:-.01em;margin:2px 0 6px}
.kpi .k-v small{font-size:14px;font-weight:500;color:var(--muted)}
.kpi .k-s{font-size:12.5px;color:var(--muted);margin-top:auto}
.kpi .k-spark{position:absolute;right:14px;top:16px;width:92px;height:46px;pointer-events:none}
.kpi.dark{background:var(--ink);color:#fff}
.kpi.dark .k-ic{background:var(--ink-4);color:var(--amber)}
.kpi.dark .k-l{color:#D4D4D4}.kpi.dark .k-s{color:#A3A3A3}.kpi.dark .k-v small{color:#A3A3A3}
.kpi.dark .up{color:#4ADE80}
.up{color:var(--ok);font-weight:600}.down{color:var(--err);font-weight:600}
.li{display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid #F2F2F2}
.li:last-child{border-bottom:0}
.li .tt{font-weight:600;font-size:14px}.li .ss{font-size:12.5px;color:var(--muted)}

/* ---------- Charts ---------- */
.chart-tip{position:absolute;background:var(--ink);color:#fff;font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:9px;white-space:nowrap;pointer-events:none}
.donut-wrap{display:grid;grid-template-columns:160px minmax(0,1fr);gap:18px;align-items:center}
.legend-list{display:flex;flex-direction:column;gap:12px;font-size:13.5px}
.legend-list div{display:flex;align-items:center;gap:10px}
.legend-list i{width:11px;height:11px;border-radius:50%;flex:none}
.legend-list span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ---------- Stepper ---------- */
.steps{display:flex;align-items:center;margin-top:14px}
.step{display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--muted);white-space:nowrap}
.step .c{width:26px;height:26px;border-radius:50%;border:2px solid var(--border-2);display:grid;place-items:center;font-size:12px;font-weight:700;background:#fff}
.step.done .c{background:var(--accent);border-color:var(--accent);color:#111}
.step.cur{color:var(--text);font-weight:700}.step.cur .c{border-color:var(--accent);color:var(--primary);box-shadow:0 0 0 4px var(--accent-100)}
.step-line{flex:1;height:2px;background:var(--border-2);margin:0 10px;min-width:20px}
.step-line.done{background:var(--accent)}

/* ---------- Modal + toast ---------- */
.ov{position:fixed;inset:0;background:rgba(10,10,10,.55);display:grid;place-items:center;z-index:100;padding:20px}
.modal{background:#fff;border-radius:22px;width:min(640px,100%);max-height:calc(100vh - 40px);display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.modal.lg{width:min(840px,100%)}.modal.sm{width:min(460px,100%)}
.m-h{padding:16px 22px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px}
.m-h h2{font-size:18px;margin:0}
.m-b{padding:18px 22px;overflow:auto}
.m-f{padding:14px 22px;border-top:1px solid var(--border);display:flex;gap:8px;align-items:center}
#toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:300;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none}
.toast{background:var(--ink);color:#fff;padding:11px 16px;border-radius:12px;font-size:14px;box-shadow:0 10px 28px rgba(0,0,0,.3);display:flex;gap:8px;align-items:center;max-width:560px}
.toast svg{color:var(--amber)}

/* ---------- Notification panel (A-06) ---------- */
.np{position:fixed;top:128px;right:28px;width:400px;max-height:calc(100vh - 150px);background:#fff;border:1px solid var(--border);border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.25);z-index:40;display:flex;flex-direction:column;overflow:hidden}
.np-i{display:flex;gap:10px;padding:12px 16px;border-top:1px solid #F2F2F2;cursor:pointer;font-size:14px}
.np-i:hover{background:#FAFAF9}
.np-i.unread{background:#FFFBF5}.np-i.unread .tt{font-weight:700}
.np-i .ic{width:34px;height:34px;border-radius:11px;background:var(--accent-100);display:grid;place-items:center;flex:none;color:var(--accent)}
.np-i .ud{width:8px;height:8px;border-radius:50%;background:var(--accent);flex:none;margin-top:8px}

/* ---------- Auth ---------- */
.auth{min-height:calc(100vh - 44px);display:flex;align-items:center;justify-content:center;gap:24px;padding:24px;flex-wrap:wrap;background:radial-gradient(circle at 15% 10%,rgba(249,115,22,.28) 0,transparent 40%),radial-gradient(circle at 85% 90%,rgba(251,191,36,.18) 0,transparent 40%),var(--ink)}
.auth-card{width:min(430px,100%);background:#fff;border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.4);padding:32px}
.au-brand{display:flex;gap:12px;align-items:center;margin-bottom:22px}
.au-brand b{display:block;font-size:16px;line-height:1.3}.au-brand small{color:var(--muted)}
.au-t{font-size:22px;margin:0 0 4px}
.pw{position:relative}.pw .in{padding-right:64px}
.pw button{position:absolute;right:6px;top:6px;height:28px;border:0;background:none;color:var(--primary);cursor:pointer;font-size:13px;font-weight:600;padding:0 8px}
.otp{display:flex;gap:8px;justify-content:space-between;margin:16px 0}
.otp input{width:50px;height:58px;text-align:center;font-size:22px;font-weight:700;padding:0}
.demo{width:min(300px,100%);border:1.5px dashed var(--amber);background:#FFFBEB;border-radius:16px;padding:14px;font-size:13px}
.demo h4{margin:0 0 6px;font-size:13px;color:#92400E}
.demo .btn{margin:2px 0}
.ck{list-style:none;padding:0;margin:6px 0 0;font-size:13px}
.ck li{display:flex;gap:6px;align-items:center;color:var(--muted)}
.ck li.ok{color:var(--ok)}
.ck li::before{content:'○';width:14px}.ck li.ok::before{content:'✓';font-weight:700}

/* ---------- Phone (ฝ่ายจัดส่ง) ---------- */
.stage{min-height:calc(100vh - 44px);display:flex;justify-content:center;align-items:flex-start;gap:24px;padding:16px;background:radial-gradient(circle at 30% 0%,rgba(249,115,22,.18) 0,transparent 45%),var(--ink);flex-wrap:wrap}
.phone{width:390px;height:min(844px,calc(100vh - 76px));background:#fff;border-radius:40px;border:9px solid #000;overflow:hidden;display:flex;flex-direction:column;position:relative;box-shadow:0 0 0 1px #333,0 24px 50px rgba(0,0,0,.5);flex:none;font-size:16px}
.phone.w360{width:360px}
.m-status{height:28px;flex:none;display:flex;justify-content:space-between;align-items:center;padding:0 24px;font-size:12px;font-weight:700;background:var(--ink);color:#fff}
.m-top{flex:none;padding:8px 14px 12px;display:flex;align-items:center;gap:8px;background:var(--ink);color:#fff;min-height:56px}
.m-top h2{font-size:19px;margin:0;line-height:1.25}.m-top small{display:block;font-size:12px;color:#A3A3A3;font-weight:400}
.m-top .code{background:var(--ink-4);color:#A3A3A3}
.m-back{width:44px;height:44px;border:0;background:var(--ink-3);color:#fff;display:grid;place-items:center;cursor:pointer;border-radius:12px;flex:none}
.m-scroll{flex:1;overflow:auto;background:#F5F5F4;padding:14px 14px 20px;border-radius:22px 22px 0 0;margin-top:-6px}
.m-scroll.white{background:#fff;border-radius:0;margin-top:0}
.m-sum{flex:none;background:var(--ink);color:#fff;padding:10px 18px;font-size:14px;display:flex;justify-content:space-between;align-items:center;cursor:pointer}
.m-sum b{font-variant-numeric:tabular-nums;color:var(--amber)}
.m-sum .red{color:#FCA5A5}
.m-nav{flex:none;display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--border);background:#fff;padding-bottom:12px}
.m-nav a{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0 2px;font-size:12px;color:var(--muted);text-decoration:none;min-height:52px}
.m-nav a.on{color:var(--primary);font-weight:700}
.m-card{background:#fff;border:1px solid var(--border);border-radius:18px;padding:14px;margin-bottom:12px}
.m-card h3{margin:0 0 8px;font-size:16px}
.job.done{opacity:.75}
.j-name{font-size:17px;font-weight:700;margin:4px 0 2px}
.j-line{display:flex;gap:6px;align-items:flex-start;font-size:14px;color:var(--text-2);margin:2px 0}
.j-line svg{flex:none;margin-top:3px;color:var(--muted)}
.collect{background:linear-gradient(135deg,var(--amber),var(--accent));color:#111;border-radius:14px;padding:11px 14px;font-weight:800;font-size:17px;display:flex;align-items:center;gap:8px;margin:10px 0}
.collected{background:var(--ok-bg);color:var(--ok);border-radius:12px;padding:8px 12px;font-weight:600;margin:10px 0}
.m-prog{background:var(--ink);color:#fff;border-radius:18px;padding:14px 16px;margin-bottom:12px}
.m-prog .hint{color:#A3A3A3}
.bar{height:8px;background:#333;border-radius:4px;overflow:hidden;margin-top:8px}.bar i{display:block;height:100%;background:linear-gradient(90deg,var(--amber),var(--accent))}
.big-amt{font-size:38px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.2;color:var(--text)}
.step-q{display:flex;align-items:center;border:1px solid var(--border-2);border-radius:12px;overflow:hidden}
.step-q button{width:44px;height:44px;border:0;background:#F5F5F4;font-size:20px;cursor:pointer}
.step-q span{width:52px;text-align:center;font-weight:700;font-size:18px}
.sig{position:relative;border:1.5px dashed var(--border-2);border-radius:14px;height:150px;background:#fff}
.sig canvas{width:100%;height:100%;touch-action:none;display:block}
.sig .ph{position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);pointer-events:none;font-size:14px}
.photos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.photo{aspect-ratio:1;border:1.5px dashed var(--border-2);border-radius:14px;display:grid;place-items:center;color:var(--muted);font-size:12px;cursor:pointer;background:#fff;text-align:center}
.photo.has{border-style:solid;background:linear-gradient(135deg,#FDBA74,#F97316);color:#111;font-weight:700}
.p-ov{position:absolute;inset:0;background:rgba(10,10,10,.55);display:flex;align-items:center;justify-content:center;padding:18px;z-index:20}
.p-ov.bottom{align-items:flex-end;padding:0}
.p-dialog{background:#fff;border-radius:20px;padding:20px;width:100%}
.p-sheet{background:#fff;border-radius:22px 22px 0 0;padding:16px 16px 22px;width:100%;max-height:85%;overflow:auto}
.ok-ic{width:72px;height:72px;border-radius:50%;background:var(--ok-bg);color:var(--ok);display:grid;place-items:center;margin:8px auto 12px}
.m-chip{display:flex;gap:6px;background:#F2F2F2;border-radius:14px;padding:4px}
.m-chip button{flex:1;min-height:46px;border:0;background:transparent;border-radius:11px;cursor:pointer;font-weight:600;font-size:15px;color:var(--text-2)}
.m-chip button.on{background:var(--ink);color:#fff}
.phone .in{height:48px;font-size:16px;border-radius:12px}
.phone textarea.in{height:auto}
.offline{background:#404040;color:#fff;font-size:13px;padding:6px 14px;flex:none}

/* ---------- A4 documents ---------- */
.docbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.docstage{background:#E7E5E4;padding:28px;border-radius:20px;overflow:auto;display:flex;justify-content:center}
.paper{width:794px;min-height:1123px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:44px 52px;position:relative;font-family:'Sarabun','Noto Sans Thai',sans-serif;font-size:13.5px;color:#000;line-height:1.45;flex:none;overflow:hidden}
.paper h1{font-size:22px;margin:0}
.paper .dt{width:100%;border-collapse:collapse;font-size:13px}
.paper .dt th,.paper .dt td{border:1px solid #333;padding:4px 7px}
.paper .dt th{background:#F1F5F9;font-weight:700;text-align:center}
.paper .box{border:1px solid #333;padding:8px 10px;border-radius:4px}
.paper .sign{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:40px;text-align:center;font-size:13px}
.paper .sign .ln{border-bottom:1px dotted #000;height:36px;margin-bottom:4px}
.paper .logo{background:#111;color:#F97316}
.wm{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:5}
.wm span{font-size:150px;font-weight:700;color:rgba(220,38,38,.16);transform:rotate(-30deg);border:10px solid rgba(220,38,38,.16);padding:0 40px;border-radius:20px}
.orig{display:inline-block;border:2px solid #000;padding:0 14px;font-weight:700;font-size:15px;margin-top:4px}

/* ---------- Misc ---------- */
.empty{text-align:center;padding:40px 20px;color:var(--muted)}
.empty .ill{width:84px;height:84px;border-radius:26px;background:var(--accent-100);color:var(--accent);display:grid;place-items:center;margin:0 auto 12px}
.empty h3{color:var(--text);margin:0 0 4px;font-size:17px}
.skel{background:linear-gradient(90deg,#EDEDED 25%,#F6F6F6 50%,#EDEDED 75%);background-size:200% 100%;animation:sk 1.4s infinite;border-radius:10px}
@keyframes sk{0%{background-position:200% 0}100%{background-position:-200% 0}}
.legend{display:flex;gap:14px;font-size:13px;color:var(--muted)}
.legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:-1px}
.hbar{height:8px;border-radius:4px;background:linear-gradient(90deg,var(--amber),var(--accent))}
.side-list a{display:block;padding:9px 12px;border-radius:12px;text-decoration:none;color:var(--text-2);font-size:14px}
.side-list a:hover{background:var(--bg)}
.side-list a.on{background:var(--ink);color:#fff;font-weight:600}
.side-list .sec{font-size:11px;color:var(--muted);font-weight:700;padding:12px 12px 4px;text-transform:uppercase;letter-spacing:.06em}
.sticky{position:sticky;top:0}
.annot{border-left:3px solid var(--accent);background:var(--accent-50);padding:10px 14px;border-radius:0 12px 12px 0;font-size:13.5px}
.thumb{width:36px;height:36px;border-radius:11px;background:#F2F2F2;display:grid;place-items:center;flex:none;color:var(--text-2)}
@media (max-width:1280px){.g5{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){.skel{animation:none}}
@media print{
  body *{visibility:hidden}
  .paper,.paper *{visibility:visible}
  .paper{position:absolute;left:0;top:0;box-shadow:none}
  @page{size:A4;margin:0}
}
```

