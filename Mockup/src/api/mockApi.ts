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
