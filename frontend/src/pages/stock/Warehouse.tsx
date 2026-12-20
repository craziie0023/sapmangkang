/** C-03 คลังสินค้า (จัดการสต็อก) — รับเข้า / ปรับปรุง / เคลม + ประวัติ Audit (SD-03) */
import { useEffect, useState, type ReactNode } from 'react';
import {
  ApiError, hasRole, listProducts, listStockLogs, stockAdjust, stockClaim, stockReceive,
  type AuditEntry, type AuthUser, type Product,
} from '../../api';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { fi } from '../../lib/format';

type OpMode = 'receive' | 'adjust' | 'claim';
const ACTOR: Record<AuthUser['role'], string> = { owner: 'ผู้บริหาร', sales: 'ฝ่ายขาย', wh: 'ฝ่ายคลัง', driver: 'ฝ่ายจัดส่ง' };
const LOG_LABEL: Record<AuditEntry['type'], [string, string]> = {
  STOCK_IN: ['s-closed', 'รับเข้า'], STOCK_OUT: ['s-cancel', 'ตัดขาย'], VOID_RETURN: ['s-ready', 'คืนจากยกเลิก'],
  ADJUST_ADD: ['s-closed', 'ปรับเพิ่ม'], ADJUST_SUBTRACT: ['s-pending', 'ปรับลด'],
  CLAIM_RESTOCK: ['s-closed', 'เคลมคืนขาย'], CLAIM_DAMAGED: ['s-expired', 'เคลมของเสีย'],
  DELIVERED: ['s-ready', 'ส่งของสำเร็จ'],
};
// กันหน้าจอดำ: ชนิด log ที่ยังไม่มีใน map จะใช้ค่าสำรองแทนการ crash
const logLabel = (t: AuditEntry['type']): [string, string] => LOG_LABEL[t] ?? ['s-pending', t];

export default function Warehouse({ user }: { user: AuthUser }) {
  const [tab, setTab] = useState<'stock' | 'log'>('stock');
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [op, setOp] = useState<{ mode: OpMode; product: Product } | null>(null);
  const canAct = hasRole(user, 'wh');

  const load = () => {
    setLoading(true); setErr('');
    Promise.all([listProducts(), listStockLogs()])
      .then(([ps, ls]) => { setProducts(ps); setLogs(ls); })
      .catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const header = (
    <div className="ph">
      <div>
        <h1><span className="code">C-03</span>คลังสินค้า (จัดการสต็อก)</h1>
        <div className="sub">รับเข้า · ปรับปรุงยอด · บันทึกเคลม · ทุกการเคลื่อนไหวบันทึก Audit Log</div>
      </div>
    </div>
  );
  if (loading) return <>{header}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err) return <>{header}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></>;

  return (
    <>{header}
      {flash && <div className="mb12"><div className="alert a-ok"><Icon n="check" /><div className="sp">{flash}</div></div></div>}
      <div className="tabs">
        <button className={`tab ${tab === 'stock' ? 'on' : ''}`} onClick={() => setTab('stock')}>สต็อกปัจจุบัน <span className="cnt">{products.length}</span></button>
        <button className={`tab ${tab === 'log' ? 'on' : ''}`} onClick={() => setTab('log')}>ประวัติการเคลื่อนไหว <span className="cnt">{logs.length}</span></button>
      </div>

      {tab === 'stock' ? (
        <div className="card" style={{ padding: 0 }}>
          <div className="tbl-wrap">
            <table className="t">
              <thead><tr><th>สินค้า</th><th className="num">คงเหลือ</th><th className="num">จองแล้ว</th><th className="num">พร้อมขาย</th>
                <th className="num">ชำรุด</th><th className="num">จุดสั่งซื้อ</th>{canAct && <th>จัดการสต็อก</th>}</tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td><b>{p.name}</b><div className="hint">{p.id} · {p.per}</div></td>
                    <td className={`num b ${p.onhand < p.rop ? 'red' : ''}`}>{fi(p.onhand)}</td>
                    <td className="num">{fi(p.res)}</td>
                    <td className="num">{fi(p.avail)}</td>
                    <td className="num">{fi(p.dmg)}</td>
                    <td className="num">{fi(p.rop)}</td>
                    {canAct && <td><div className="row" style={{ gap: 6 }}>
                      <button className="btn sm" onClick={() => setOp({ mode: 'receive', product: p })}>+ รับเข้า</button>
                      <button className="btn sm" onClick={() => setOp({ mode: 'adjust', product: p })}>ปรับปรุง</button>
                      <button className="btn sm" onClick={() => setOp({ mode: 'claim', product: p })}>เคลม</button>
                    </div></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!canAct && <div className="card-b hint">โหมดดูอย่างเดียว — เฉพาะฝ่ายคลังสินค้าจัดการสต็อกได้</div>}
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="tbl-wrap">
            <table className="t">
              <thead><tr><th>เวลา</th><th>ประเภท</th><th>สินค้า</th><th className="num">เปลี่ยนแปลง</th><th>เหตุผล/หมายเหตุ</th><th>ผู้ตรวจเช็ค</th><th>ผู้ทำรายการ</th></tr></thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{l.at}</td>
                    <td><span className={`badge ${logLabel(l.type)[0]}`}>{logLabel(l.type)[1]}</span></td>
                    <td>{l.product_id ?? '–'}</td>
                    <td className={`num b ${l.qty_change < 0 ? 'red' : 'green'}`}>{l.qty_change > 0 ? `+${l.qty_change}` : l.qty_change}</td>
                    <td>{l.reason ?? '–'}{l.doc_no ? <div className="hint">{l.doc_no}</div> : null}</td>
                    <td className="sub">{l.checker_name ?? '–'}</td>
                    <td className="sub">{l.actor}</td>
                  </tr>
                ))}
                {logs.length === 0 && <tr><td colSpan={7}><div className="empty">ยังไม่มีการเคลื่อนไหว</div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {op && (
        <StockOpModal mode={op.mode} product={op.product} actor={ACTOR[user.role]}
          onClose={() => setOp(null)}
          onDone={(msg) => { setOp(null); setFlash(msg); load(); }} />
      )}
    </>
  );
}

function Field({ label, req, children }: { label: string; req?: boolean; children: ReactNode }) {
  return <div className="f"><label className={req ? 'req' : ''}>{label}</label>{children}</div>;
}

function StockOpModal({ mode, product, actor, onClose, onDone }: {
  mode: OpMode; product: Product; actor: string; onClose: () => void; onDone: (msg: string) => void;
}) {
  const [qty, setQty] = useState(1);
  const [checker, setChecker] = useState('');
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [adjMode, setAdjMode] = useState<'add' | 'subtract' | 'set'>('add');
  const [kind, setKind] = useState<'restock' | 'damaged'>('restock');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const title = mode === 'receive' ? 'รับสินค้าเข้าคลัง (+Stock In)' : mode === 'adjust' ? 'ปรับปรุงยอดสต็อก' : 'บันทึกเคลมสินค้าตีกลับ';
  const code = mode === 'receive' ? 'C-03' : mode === 'adjust' ? 'ADJ' : 'CLAIM';

  // ยอดใหม่ (พรีวิว)
  const newQty = mode === 'receive' ? product.onhand + qty
    : mode === 'adjust' ? (adjMode === 'add' ? product.onhand + qty : adjMode === 'subtract' ? product.onhand - qty : qty)
    : kind === 'restock' ? product.onhand + qty : product.onhand - qty;

  const save = async () => {
    setErr('');
    if (!(qty > 0) && !(mode === 'adjust' && adjMode === 'set')) return setErr('จำนวนต้องมากกว่า 0');
    setBusy(true);
    try {
      let msg = '';
      if (mode === 'receive') {
        if (!checker.trim()) { setBusy(false); return setErr('กรุณาระบุชื่อผู้ตรวจเช็ค'); }
        msg = (await stockReceive({ product_id: product.id, qty, checker_name: checker.trim(), note: note.trim() || undefined, actor })).message;
      } else if (mode === 'adjust') {
        if (!reason.trim()) { setBusy(false); return setErr('กรุณาระบุเหตุผลการปรับปรุง'); }
        if (!checker.trim()) { setBusy(false); return setErr('กรุณาระบุชื่อผู้ตรวจเช็ค'); }
        msg = (await stockAdjust({ product_id: product.id, mode: adjMode, qty, reason: reason.trim(), checker_name: checker.trim(), actor })).message;
      } else {
        if (!reason.trim()) { setBusy(false); return setErr('กรุณาระบุเหตุผลการเคลม'); }
        if (!checker.trim()) { setBusy(false); return setErr('กรุณาระบุชื่อผู้ตรวจเช็ค'); }
        msg = (await stockClaim({ product_id: product.id, kind, qty, reason: reason.trim(), checker_name: checker.trim(), actor })).message;
      }
      onDone(`${product.name}: ${msg}`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'บันทึกไม่สำเร็จ');
      setBusy(false);
    }
  };

  return (
    <Modal code={code} title={`${title} · ${product.name}`} onClose={onClose}
      footer={<><button className="btn" onClick={onClose} disabled={busy}>ยกเลิก</button><span className="sp" />
        <button className="btn pri" onClick={save} disabled={busy}>{busy ? 'กำลังบันทึก…' : 'บันทึก'}</button></>}>
      <div className="grid g2 mb12">
        <Field label="สินค้า"><input className="in" readOnly value={`${product.id} ${product.name}`} /></Field>
        <Field label="ยอดคงเหลือเดิม"><input className="in num b" readOnly value={`${product.onhand} แพ็ค`} /></Field>
      </div>

      {mode === 'adjust' && (
        <div className="f mb12"><label className="req">โหมด</label>
          <select className="in" value={adjMode} onChange={(e) => setAdjMode(e.target.value as 'add' | 'subtract' | 'set')}>
            <option value="add">ปรับเพิ่ม (+)</option><option value="subtract">ปรับลด (−)</option><option value="set">ตั้งยอดใหม่ (=)</option>
          </select></div>
      )}
      {mode === 'claim' && (
        <div className="f mb12"><label className="req">ประเภทเคลม</label>
          <select className="in" value={kind} onChange={(e) => setKind(e.target.value as 'restock' | 'damaged')}>
            <option value="restock">คืนสต็อกพร้อมขาย (restock)</option>
            <option value="damaged">ตัดเป็นของเสียชำรุด (damaged)</option>
          </select></div>
      )}

      <div className="grid g2 mb12">
        <Field label={mode === 'adjust' && adjMode === 'set' ? 'ยอดใหม่ (แพ็ค)' : 'จำนวน (แพ็ค)'} req>
          <input className="in num" type="number" min={mode === 'adjust' && adjMode === 'set' ? 0 : 1} value={qty} onChange={(e) => setQty(+e.target.value)} /></Field>
        <Field label="ยอดคงเหลือใหม่ (พรีวิว)">
          <input className={`in num b ${newQty < 0 ? 'red' : ''}`} readOnly value={`${newQty} แพ็ค`} /></Field>
      </div>

      {mode !== 'receive' && (
        <Field label="เหตุผล" req><input className="in" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={mode === 'adjust' ? 'เช่น ตรวจนับไม่ตรง' : 'เช่น สินค้าแตกหักระหว่างขนส่ง'} /></Field>
      )}
      {mode === 'receive' && (
        <Field label="หมายเหตุ"><input className="in" value={note} onChange={(e) => setNote(e.target.value)} placeholder="เช่น ล็อตใหม่จากผู้ขาย" /></Field>
      )}
      <div className="mt12"><Field label="ชื่อผู้ตรวจเช็ค" req><input className="in" value={checker} onChange={(e) => setChecker(e.target.value)} placeholder="เช่น สมชาย รักงาน" /></Field></div>

      {newQty < 0 && <div className="mt8"><div className="alert a-warn"><Icon n="alert" /><div className="sp">ยอดคงเหลือใหม่ติดลบ ระบบจะระงับการบันทึก</div></div></div>}
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}
