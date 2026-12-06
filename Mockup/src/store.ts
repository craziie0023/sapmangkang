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
