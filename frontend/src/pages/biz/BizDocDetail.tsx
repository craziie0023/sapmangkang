/** B-05 รายละเอียดเอกสารธุรกิจ — ดำเนินการตามสาย QT→INV→RE→DO + ยกเลิก */
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ApiError, confirmDelivery, getDeal, hasRole, issueDelivery, issueInvoiceFromQuote, issueReceipt, voidDeal,
  type AuthUser, type BizDealDetail, type BizDocType, type DealStatus, type TradeTerm,
} from '../../api';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { fmt } from '../../lib/format';

const BADGE: Record<DealStatus, string> = {
  quote_pending: 's-quote', inv_await_pay: 's-pending', inv_await_ship: 's-pending',
  paid_await_ship: 's-ready', out_for_delivery: 's-partial', shipped_await_pay: 's-partial',
  completed: 's-closed', void: 's-cancel',
};
const ACTOR: Record<AuthUser['role'], string> = { owner: 'ผู้บริหาร', sales: 'ฝ่ายขาย', wh: 'ฝ่ายคลัง', driver: 'ฝ่ายจัดส่ง' };

function Card({ title, right, children, body = true }: { title: ReactNode; right?: ReactNode; children: ReactNode; body?: boolean }) {
  return <div className="card"><div className="card-h"><h3>{title}</h3>{right && <div className="r">{right}</div>}</div>{body ? <div className="card-b">{children}</div> : children}</div>;
}

export default function BizDocDetail({ user }: { user: AuthUser }) {
  const nav = useNavigate();
  const { no = '' } = useParams();
  const [d, setD] = useState<BizDealDetail | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [busy, setBusy] = useState(false);
  const [termModal, setTermModal] = useState(false);
  const [voidModal, setVoidModal] = useState(false);
  const actor = ACTOR[user.role];

  const load = () => {
    setLoading(true); setErr('');
    getDeal(no).then(setD).catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ')).finally(() => setLoading(false));
  };
  useEffect(load, [no]); // eslint-disable-line

  const run = async (fn: () => Promise<BizDealDetail>, msg: string) => {
    setBusy(true); setErr('');
    try { const r = await fn(); setD(r); setFlash(msg); }
    catch (e) { setErr(e instanceof ApiError ? e.message : 'ทำรายการไม่สำเร็จ'); }
    finally { setBusy(false); }
  };

  const header = (
    <div className="ph">
      <div>
        <div className="crumb"><a onClick={() => nav('/biz')}>เอกสารธุรกิจ</a> / {no}</div>
        <h1><span className="code">B-05</span>รายละเอียดเอกสารธุรกิจ</h1>
      </div>
      <div className="act"><button className="btn" onClick={() => nav('/biz')}><Icon n="chevL" s={16} />กลับ</button></div>
    </div>
  );

  if (loading) return <>{header}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err && !d) return <>{header}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></>;
  if (!d) return <>{header}<div className="empty">ไม่พบเอกสาร</div></>;

  const c = d.customer;
  const sales = hasRole(user, 'sales');
  const wh = hasRole(user, 'wh');
  const driver = hasRole(user, 'driver');
  const st = d.status;
  const delivered = st === 'shipped_await_pay' || st === 'completed';   // ฝ่ายจัดส่งยืนยันแล้ว

  // ปุ่มดำเนินการตามสถานะ + สิทธิ์
  const actions: ReactNode[] = [];
  if (st === 'quote_pending' && sales) actions.push(<button key="inv" className="btn pri" disabled={busy} onClick={() => setTermModal(true)}>ออกใบแจ้งหนี้ (INV)</button>);
  if (st === 'inv_await_pay' && sales) actions.push(<button key="re" className="btn pri" disabled={busy} onClick={() => run(() => issueReceipt(no, actor), 'ออกใบเสร็จรับเงินแล้ว · รอคลังจัดส่ง')}>ออกใบเสร็จรับเงิน (RE)</button>);
  if (st === 'paid_await_ship' && wh) actions.push(<button key="do" className="btn pri" disabled={busy} onClick={() => run(() => issueDelivery(no, actor), 'ออกใบส่งของแล้ว · ส่งต่อฝ่ายจัดส่ง')}>ออกใบส่งของ (DO)</button>);
  if (st === 'inv_await_ship' && wh) actions.push(<button key="do2" className="btn pri" disabled={busy} onClick={() => run(() => issueDelivery(no, actor), 'ออกใบส่งของแล้ว · ส่งต่อฝ่ายจัดส่ง')}>ออกใบส่งของ (DO)</button>);
  if (st === 'out_for_delivery' && driver) actions.push(<button key="dlv" className="btn pri" disabled={busy} onClick={() => run(() => confirmDelivery(no, actor), d.trade_term === 'ship_first' ? 'ยืนยันส่งของสำเร็จ · รอฝ่ายขายออกใบเสร็จ' : 'ยืนยันส่งของสำเร็จ · ปิดงาน')}>ยืนยันส่งของสำเร็จ</button>);
  if (st === 'shipped_await_pay' && sales) actions.push(<button key="re2" className="btn pri" disabled={busy} onClick={() => run(() => issueReceipt(no, actor), 'ออกใบเสร็จรับเงินแล้ว · ปิดงาน')}>ออกใบเสร็จรับเงิน (RE)</button>);
  if (sales && st !== 'completed' && st !== 'void') actions.push(<button key="void" className="btn danger" disabled={busy} onClick={() => setVoidModal(true)}>ยกเลิกเอกสาร (Void)</button>);

  // ขั้นตอน (ขึ้นกับเงื่อนไขการค้า)
  const haveType = (t: BizDocType) => d.papers.some((p) => p.doc_type === t);
  let steps: [string, boolean][];
  if (d.trade_term === 'ship_first') {
    steps = [['ใบส่งของ', haveType('DO')], ['ส่งของสำเร็จ', delivered], ['ใบเสร็จรับเงิน', haveType('RE')], ['เสร็จสิ้น', st === 'completed']];
  } else if (d.trade_term === 'pay_first') {
    steps = [['ใบเสร็จรับเงิน', haveType('RE')], ['ใบส่งของ', haveType('DO')], ['ส่งของสำเร็จ', st === 'completed'], ['เสร็จสิ้น', st === 'completed']];
  } else {
    steps = [['ใบเสนอราคา', true], ['ออกใบแจ้งหนี้', false], ['—', false], ['เสร็จสิ้น', false]];
  }

  return (
    <>{header}
      {flash && <div className="mb12"><div className="alert a-ok"><Icon n="check" /><div className="sp">{flash}</div></div></div>}
      {err && <div className="mb12"><div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></div>}

      <div className="card mb12"><div className="card-b">
        <div className="row wrap between">
          <div>
            <div className="row"><h2 style={{ margin: 0, fontSize: 20 }}>{d.no}</h2><span className={`badge ${BADGE[st]}`}>{d.statusLabel}</span></div>
            <div className="hint">{c?.name} · {c?.branch} · สร้างเมื่อ {d.date}
              {d.trade_term && ` · เงื่อนไข ${d.trade_term === 'pay_first' ? 'รับเงินก่อนส่งของ' : 'ส่งของก่อนรับเงิน'}`}
              {` · โดย ${d.created_by}`}</div>
          </div>
          <dl className="kv" style={{ gridTemplateColumns: 'auto auto' }}><dt>ยอดรวมทั้งสิ้น</dt><dd className="num b" style={{ fontSize: 18 }}>{fmt(d.grand_total)}</dd></dl>
        </div>
        {st !== 'void' && (
          <div className="steps" aria-label="ขั้นตอนเอกสาร">
            {steps.map(([label, done], i) => (
              <Fragment key={i}>
                {i > 0 && <div className={`step-line ${done ? 'done' : ''}`} />}
                <div className={`step ${done ? 'done' : ''}`}><span className="c">{done ? '✓' : i + 1}</span>{label}</div>
              </Fragment>
            ))}
          </div>
        )}
        {d.void_reason && <div className="mt8"><div className="alert a-err"><Icon n="alert" /><div className="sp">ยกเลิกแล้ว · สาเหตุ: {d.void_reason}</div></div></div>}
        {actions.length > 0 && <div className="row mt12" style={{ gap: 8 }}>{actions}</div>}
        {hasRole(user, 'owner') && !sales && !wh && !driver && <div className="hint mt12">โหมดผู้บริหาร (ดูอย่างเดียว) — ไม่สามารถดำเนินการเอกสารได้</div>}
      </div></div>

      <div className="grid g2">
        <Card title="รายการสินค้า" body={false}>
          <table className="t"><thead><tr><th>สินค้า</th><th className="num">จำนวน</th><th className="num">ราคา/แพ็ค</th><th className="num">จำนวนเงิน</th></tr></thead>
            <tbody>
              {d.lines.map((l) => (
                <tr key={l.product_id}><td>{l.product_id} {l.name}</td><td className="num">{l.qty} แพ็ค</td>
                  <td className="num">{fmt(l.unit_price)}</td><td className="num">{fmt(l.amount)}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="card-b" style={{ borderTop: '1px solid var(--border)' }}>
            <div className="row between" style={{ fontSize: 14 }}><span>รวมก่อน VAT</span><b className="num">{fmt(d.subtotal)}</b></div>
            <div className="row between" style={{ fontSize: 14 }}><span>VAT {d.vat_rate}%</span><b className="num">{fmt(d.vat)}</b></div>
            <div className="row between mt8" style={{ fontSize: 16 }}><span>ยอดรวมทั้งสิ้น</span><b className="num">{fmt(d.grand_total)}</b></div>
          </div>
        </Card>

        <Card title="เอกสารที่ออกในสาย" body={false}>
          <table className="t"><thead><tr><th>เลขที่</th><th>ประเภท</th><th>วันที่</th><th>อ้างอิง</th><th className="num">ยอด</th><th style={{ width: 96 }}></th></tr></thead>
            <tbody>
              {d.papers.map((p) => (
                <tr key={p.no}><td className="b">{p.no}</td><td>{p.typeLabel}</td><td style={{ whiteSpace: 'nowrap' }}>{p.date}</td>
                  <td className="sub">{p.source_no ?? '–'}</td><td className="num">{fmt(p.amount)}</td>
                  <td><button className="btn sm" onClick={() => nav(`/biz/paper/${encodeURIComponent(p.no)}`)}><Icon n="printer" s={14} />ดู/พิมพ์</button></td></tr>
              ))}
              {d.papers.length === 0 && <tr><td colSpan={6}><div className="empty">ยังไม่มีเอกสาร</div></td></tr>}
            </tbody>
          </table>
          {c && (
            <div className="card-b" style={{ borderTop: '1px solid var(--border)' }}>
              <div className="lbl mb12">ข้อมูลลูกค้า</div>
              <div className="hint">{c.name} · {c.type} · {c.branch}<br />เลขภาษี {c.tax}<br />{c.addr}</div>
            </div>
          )}
        </Card>
      </div>

      {termModal && (
        <TermModal no={no} actor={actor} onClose={() => setTermModal(false)}
          onDone={(r, msg) => { setTermModal(false); setD(r); setFlash(msg); }} />
      )}
      {voidModal && (
        <VoidModal no={no} actor={actor} onClose={() => setVoidModal(false)}
          onDone={(r) => { setVoidModal(false); setD(r); setFlash('ยกเลิกเอกสารแล้ว' + (r.is_stock_deducted ? ' · คืนสต็อกเข้าคลังแล้ว' : '')); }} />
      )}
    </>
  );
}

function TermModal({ no, actor, onClose, onDone }: { no: string; actor: string; onClose: () => void; onDone: (r: BizDealDetail, msg: string) => void }) {
  const [term, setTerm] = useState<TradeTerm>('pay_first');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setErr('');
    try {
      const r = await issueInvoiceFromQuote(no, { trade_term: term, actor });
      onDone(r, `ออกใบแจ้งหนี้แล้ว · ตัดสต็อก · ${term === 'pay_first' ? 'รอชำระเงินก่อนส่ง' : 'รอจัดส่ง (เครดิต)'}`);
    } catch (e) { setErr(e instanceof ApiError ? e.message : 'ทำรายการไม่สำเร็จ'); setBusy(false); }
  };
  return (
    <Modal code="INV" title="ออกใบแจ้งหนี้ — เลือกเงื่อนไขการค้า" onClose={onClose}
      footer={<><button className="btn" onClick={onClose} disabled={busy}>ยกเลิก</button><span className="sp" />
        <button className="btn pri" onClick={go} disabled={busy}>{busy ? 'กำลังออก…' : 'ออกใบแจ้งหนี้ (ตัดสต็อก)'}</button></>}>
      <div className="f mb12"><label className="req">เงื่อนไขการค้า</label>
        <select className="in" value={term} onChange={(e) => setTerm(e.target.value as TradeTerm)}>
          <option value="pay_first">รับเงินก่อนส่งของ (pay_first)</option>
          <option value="ship_first">ส่งของก่อนรับเงิน (ship_first)</option>
        </select></div>
      <div className="alert a-info"><Icon n="info" /><div className="sp">ระบบจะตัดสต็อกทันที ล็อกค่า VAT ณ วันออกบิล และระงับถ้าสต็อกไม่พอ</div></div>
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}

function VoidModal({ no, actor, onClose, onDone }: { no: string; actor: string; onClose: () => void; onDone: (r: BizDealDetail) => void }) {
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!reason.trim()) return setErr('กรุณาระบุสาเหตุการยกเลิก');
    setBusy(true); setErr('');
    try { onDone(await voidDeal(no, reason.trim(), actor)); }
    catch (e) { setErr(e instanceof ApiError ? e.message : 'ทำรายการไม่สำเร็จ'); setBusy(false); }
  };
  return (
    <Modal code="Void" title="ยกเลิกเอกสาร" onClose={onClose}
      footer={<><button className="btn" onClick={onClose} disabled={busy}>ไม่ยกเลิก</button><span className="sp" />
        <button className="btn danger" onClick={go} disabled={busy}>{busy ? 'กำลังยกเลิก…' : 'ยืนยันการยกเลิก'}</button></>}>
      <div className="f mb12"><label className="req">สาเหตุการยกเลิก</label>
        <textarea className="in" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="เช่น ลูกค้ายกเลิกคำสั่งซื้อ" /></div>
      <div className="alert a-warn"><Icon n="alert" /><div className="sp">ถ้าเอกสารตัดสต็อกไปแล้ว ระบบจะบวกสต็อกคืนคลังอัตโนมัติ (VOID_RETURN)</div></div>
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}
