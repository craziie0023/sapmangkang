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
