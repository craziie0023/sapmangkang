/** B-02 จัดการเอกสารธุรกิจ — สายงาน QT→INV→RE→DO (ดึงจริงจาก /api/biz) */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ApiError, createInvoice, createQuote, hasRole, listBizCustomers, listDeals, listProducts,
  type AuthUser, type BizCustomer, type BizDeal, type BizLineInput, type DealStatus, type Product, type TradeTerm,
} from '../../api';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { fmt } from '../../lib/format';

type Tab = 'all' | DealStatus;
const TABS: [Tab, string][] = [
  ['all', 'ทั้งหมด'], ['quote_pending', 'รอการตัดสินใจ'], ['inv_await_pay', 'รอชำระเงิน'],
  ['inv_await_ship', 'รอจัดส่ง'], ['paid_await_ship', 'รอคลังจัดส่ง'], ['out_for_delivery', 'กำลังนำส่ง'],
  ['shipped_await_pay', 'รอชำระ (เครดิต)'], ['completed', 'เสร็จสิ้น'], ['void', 'ยกเลิก'],
];
const BADGE: Record<DealStatus, string> = {
  quote_pending: 's-quote', inv_await_pay: 's-pending', inv_await_ship: 's-pending',
  paid_await_ship: 's-ready', out_for_delivery: 's-partial', shipped_await_pay: 's-partial',
  completed: 's-closed', void: 's-cancel',
};
const ACTOR: Record<AuthUser['role'], string> = { owner: 'ผู้บริหาร', sales: 'ฝ่ายขาย', wh: 'ฝ่ายคลัง', driver: 'ฝ่ายจัดส่ง' };

const TAB_KEYS: Tab[] = ['all', 'quote_pending', 'inv_await_pay', 'inv_await_ship', 'paid_await_ship', 'out_for_delivery', 'shipped_await_pay', 'completed', 'void'];

const PER_PAGE = 30; // แสดงสูงสุด 30 รายการต่อหน้า

export default function BizDocList({ user }: { user: AuthUser }) {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const initialTab = (TAB_KEYS as string[]).includes(sp.get('status') ?? '') ? (sp.get('status') as Tab) : 'all';
  const [tab, setTab] = useState<Tab>(initialTab);
  const [cust, setCust] = useState('');
  const [q, setQ] = useState('');
  const [deals, setDeals] = useState<BizDeal[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [modal, setModal] = useState<'quote' | 'invoice' | null>(null);
  const [page, setPage] = useState(1);
  const canCreate = hasRole(user, 'sales');

  const load = () => {
    setLoading(true); setErr('');
    listDeals()
      .then(setDeals)
      .catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const customers = useMemo(() => {
    const m = new Map<string, string>();
    deals.forEach((d) => m.set(d.customer_id, d.custName));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [deals]);

  const base = deals.filter((d) =>
    (!cust || d.customer_id === cust) &&
    (!q || `${d.no} ${d.custName}`.toLowerCase().includes(q.toLowerCase())));
  const list = base.filter((d) => tab === 'all' || d.status === tab);

  // แบ่งหน้า: กลับไปหน้า 1 ทุกครั้งที่เปลี่ยนแท็บ/ลูกค้า/คำค้น
  useEffect(() => { setPage(1); }, [tab, cust, q]);
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const curPage = Math.min(page, totalPages);
  const start = (curPage - 1) * PER_PAGE;
  const paged = list.slice(start, start + PER_PAGE);

  const header = (
    <div className="ph">
      <div>
        <h1><span className="code">B-02</span>จัดการเอกสารธุรกิจ</h1>
        <div className="sub">ใบเสนอราคา / ใบแจ้งหนี้ / ใบเสร็จรับเงิน / ใบส่งของ · กดแถวเพื่อดูรายละเอียดและดำเนินการ</div>
      </div>
      {canCreate && (
        <div className="act">
          <button className="btn" onClick={() => setModal('quote')}><Icon n="plus" s={16} />ใบเสนอราคา</button>
          <button className="btn pri" onClick={() => setModal('invoice')}><Icon n="plus" s={16} />ใบแจ้งหนี้</button>
        </div>
      )}
    </div>
  );

  if (loading) return <>{header}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err) return <>{header}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></>;

  return (
    <>{header}
      {flash && <div className="mb12"><div className="alert a-ok"><Icon n="check" /><div className="sp">{flash}</div></div></div>}
      <div className="card">
        <div className="card-b" style={{ paddingBottom: 0 }}>
          <div className="tabs" role="tablist">
            {TABS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`}
                onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
          <div className="row wrap mb12">
            <div className="f" style={{ width: 260 }}><label>ลูกค้า</label>
              <select className="in" value={cust} onChange={(e) => setCust(e.target.value)}>
                <option value="">ทุกลูกค้า</option>
                {customers.map(([id, name]) => <option key={id} value={id}>{id} {name}</option>)}
              </select></div>
            <div className="f sp"><label>ค้นหา</label>
              <input className="in" placeholder="เลขที่หรือชื่อลูกค้า" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>
        </div>
        <div className="tbl-wrap">
          <table className="t">
            <thead><tr><th>เลขที่</th><th>วันที่</th><th>ลูกค้า</th><th>เงื่อนไข</th>
              <th className="num">ยอดรวม (บาท)</th><th>สถานะ</th></tr></thead>
            <tbody>
              {paged.map((d) => (
                <tr key={d.no} className="click" onClick={() => nav(`/biz/${d.no}`)}>
                  <td className="b">{d.no}</td>
                  <td>{d.date}</td>
                  <td>{d.custName}</td>
                  <td>{d.trade_term === 'pay_first' ? 'รับเงินก่อนส่ง' : d.trade_term === 'ship_first' ? 'ส่งก่อนรับเงิน' : <span className="muted">–</span>}</td>
                  <td className="num">{fmt(d.grand_total)}</td>
                  <td><span className={`badge ${BADGE[d.status]}`}>{d.statusLabel}</span></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={6}><div className="empty">ไม่มีรายการในแท็บนี้</div></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="card-b row between wrap" style={{ gap: 12 }}>
          <span className="hint">
            {list.length === 0 ? 'ไม่มีรายการ'
              : `แสดง ${start + 1}–${start + paged.length} จาก ${list.length} รายการ`}
          </span>
          {totalPages > 1 && (
            <div className="row" style={{ gap: 6, alignItems: 'center' }}>
              <button className="btn sm" disabled={curPage <= 1} onClick={() => setPage(curPage - 1)}>‹ ก่อนหน้า</button>
              <span className="hint" style={{ padding: '0 6px' }}>หน้า {curPage} / {totalPages}</span>
              <button className="btn sm" disabled={curPage >= totalPages} onClick={() => setPage(curPage + 1)}>ถัดไป ›</button>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <CreateDocModal mode={modal} actor={ACTOR[user.role]}
          onClose={() => setModal(null)}
          onDone={(no, msg) => { setModal(null); setFlash(msg); load(); nav(`/biz/${no}`); }} />
      )}
    </>
  );
}

// ---------- ฟอร์มสร้างใบเสนอราคา / ใบแจ้งหนี้ ----------
function CreateDocModal({ mode, actor, onClose, onDone }: {
  mode: 'quote' | 'invoice'; actor: string; onClose: () => void; onDone: (no: string, msg: string) => void;
}) {
  const [customers, setCustomers] = useState<BizCustomer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [term, setTerm] = useState<TradeTerm>('pay_first');
  const [rows, setRows] = useState<{ product_id: string; qty: number }[]>([{ product_id: '', qty: 1 }]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([listBizCustomers(), listProducts()])
      .then(([cs, ps]) => { setCustomers(cs); setProducts(ps.filter((p) => p.status === 'ขาย')); })
      .catch(() => setErr('โหลดข้อมูลลูกค้า/สินค้าไม่สำเร็จ'));
  }, []);

  const priceOf = (pid: string) => products.find((p) => p.id === pid)?.price ?? 0;
  const cust = customers.find((c) => c.id === customerId);
  const vatRate = cust?.vat_out ?? 7;
  const valid = rows.filter((r) => r.product_id && r.qty > 0);
  const subtotal = valid.reduce((s, r) => s + priceOf(r.product_id) * r.qty, 0);
  const vat = Math.round((subtotal * vatRate / 100 + Number.EPSILON) * 100) / 100;
  const grand = Math.round((subtotal + vat + Number.EPSILON) * 100) / 100;

  const setRow = (i: number, patch: Partial<{ product_id: string; qty: number }>) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const addRow = () => setRows([...rows, { product_id: '', qty: 1 }]);
  const delRow = (i: number) => setRows(rows.length > 1 ? rows.filter((_, j) => j !== i) : rows);

  const save = async () => {
    if (!customerId) return setErr('กรุณาเลือกลูกค้า');
    const lines: BizLineInput[] = valid.map((r) => ({ product_id: r.product_id, qty: r.qty }));
    if (!lines.length) return setErr('กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ');
    setBusy(true); setErr('');
    try {
      if (mode === 'quote') {
        const d = await createQuote({ customer_id: customerId, lines, actor });
        onDone(d.no, `สร้างใบเสนอราคา ${d.no} สำเร็จ · สถานะ "รอการตัดสินใจ"`);
      } else {
        const d = await createInvoice({ customer_id: customerId, lines, trade_term: term, actor });
        onDone(d.no, `ออกใบแจ้งหนี้ ${d.no} สำเร็จ · ตัดสต็อกแล้ว`);
      }
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'บันทึกไม่สำเร็จ');
      setBusy(false);
    }
  };

  const isInv = mode === 'invoice';
  return (
    <Modal code="B-02" size="lg" title={isInv ? 'ออกใบแจ้งหนี้ (INV)' : 'สร้างใบเสนอราคา (QT)'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose} disabled={busy}>ยกเลิก</button><span className="sp" />
        <button className="btn pri" onClick={save} disabled={busy}>{busy ? 'กำลังบันทึก…' : isInv ? 'ออกใบแจ้งหนี้ (ตัดสต็อก)' : 'บันทึกใบเสนอราคา'}</button></>}>
      <div className="grid g2 mb12">
        <div className="f"><label className="req">ลูกค้า</label>
          <select className="in" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">— เลือกลูกค้า —</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.id} {c.name} (VAT {c.vat_out}%)</option>)}
          </select></div>
        {isInv && (
          <div className="f"><label className="req">เงื่อนไขการค้า</label>
            <select className="in" value={term} onChange={(e) => setTerm(e.target.value as TradeTerm)}>
              <option value="pay_first">รับเงินก่อนส่งของ (pay_first)</option>
              <option value="ship_first">ส่งของก่อนรับเงิน (ship_first)</option>
            </select></div>
        )}
      </div>

      <div className="lbl mb12">รายการสินค้า</div>
      <table className="t" style={{ border: '1px solid var(--border)' }}>
        <thead><tr><th>สินค้า</th><th className="num" style={{ width: 90 }}>จำนวน</th>
          <th className="num" style={{ width: 110 }}>ราคา/แพ็ค</th><th className="num" style={{ width: 120 }}>จำนวนเงิน</th><th style={{ width: 40 }}></th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td><select className="in" value={r.product_id} onChange={(e) => setRow(i, { product_id: e.target.value })}>
                <option value="">— เลือกสินค้า —</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.id} {p.name} (คงเหลือ {p.onhand})</option>)}
              </select></td>
              <td className="num"><input className="in num" type="number" min={1} value={r.qty} onChange={(e) => setRow(i, { qty: +e.target.value })} /></td>
              <td className="num">{fmt(priceOf(r.product_id))}</td>
              <td className="num">{fmt(priceOf(r.product_id) * r.qty)}</td>
              <td><button className="icon-btn" aria-label="ลบ" onClick={() => delRow(i)}><Icon n="trash" s={16} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="btn sm mt8" onClick={addRow}><Icon n="plus" s={16} />เพิ่มรายการ</button>

      <div className="row between mt16" style={{ fontSize: 14 }}>
        <span className="hint">{isInv ? 'ออกใบแจ้งหนี้จะตัดสต็อกทันที และระบบจะระงับถ้าสต็อกไม่พอ' : 'ใบเสนอราคายังไม่ตัดสต็อก'}</span>
        <div style={{ textAlign: 'right' }}>
          <div>รวมก่อน VAT <b className="num">{fmt(subtotal)}</b></div>
          <div>VAT {vatRate}% <b className="num">{fmt(vat)}</b></div>
          <div style={{ fontSize: 16 }}>ยอดรวมทั้งสิ้น <b className="num">{fmt(grand)}</b></div>
        </div>
      </div>
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}
