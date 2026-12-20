/** C-01 สินค้าและสต็อก — ดึง/เพิ่ม/แก้ไข ผ่าน API จริง (ตาราง Product)
 *  GET /api/products · POST /api/products · PATCH /api/products/{id} */
import { useEffect, useMemo, useState } from 'react';
import { ApiError, hasRole, listProducts, type AuthUser, type Product } from '../api';
import { Icon } from '../components/Icon';
import ProductModal from '../components/ProductModal';

const fi = (n: number) => Number(n || 0).toLocaleString('en-US');
const fmt = (n: number) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ออกรหัสสินค้าใหม่ถัดไป เช่น P-007 */
function nextProductId(all: Product[]): string {
  let mx = 0;
  for (const p of all) {
    const m = /^P-(\d+)$/.exec(p.id);
    if (m) mx = Math.max(mx, Number(m[1]));
  }
  return `P-${String(mx + 1).padStart(3, '0')}`;
}

/** ส่งออกเป็นไฟล์ Excel (.csv เปิดด้วย Excel ได้ · มี BOM รองรับภาษาไทย) */
function exportCsv(rows: Product[], canCost: boolean) {
  const head = ['รหัส', 'ชื่อสินค้า', 'หมวดหมู่', 'หน่วยนับ', 'ราคา/แพ็ค', 'คงเหลือ', 'จองแล้ว', 'พร้อมขาย', 'ชำรุด', 'จุดสั่งซื้อ', ...(canCost ? ['ต้นทุน/แพ็ค'] : []), 'สถานะ'];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = rows.map((p) => [p.id, p.name, p.cat, p.per, p.price, p.onhand, p.res, p.avail, p.dmg, p.rop, ...(canCost ? [p.cost] : []), p.status].map(esc).join(','));
  const csv = '﻿' + [head.map(esc).join(','), ...lines].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'สินค้าและสต็อก.csv'; a.click();
  URL.revokeObjectURL(url);
}

export default function Products({ user }: { user: AuthUser }) {
  const canCost = hasRole(user, 'owner');          // เฉพาะเจ้าของเห็นต้นทุน
  const canEdit = hasRole(user, 'wh');             // แก้ไขสินค้า/สต็อกได้เฉพาะฝ่ายคลัง (ผู้บริหาร/ฝ่ายขายดูอย่างเดียว)
  const [all, setAll] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [modal, setModal] = useState<{ product: Product | null } | null>(null);

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [st, setSt] = useState('ขาย');
  const [low, setLow] = useState(false);

  const load = () => {
    setLoading(true); setErr('');
    listProducts()
      .then(setAll)
      .catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 3500); };
  const onSaved = (m: string) => { setModal(null); flash(m); load(); };

  const cats = useMemo(() => [...new Set(all.map((p) => p.cat))], [all]);
  const list = all.filter((p) =>
    (!q || (p.id + p.name).toLowerCase().includes(q.toLowerCase())) &&
    (!cat || p.cat === cat) && (!st || p.status === st) && (!low || p.onhand < p.rop));

  const lowN = all.filter((p) => p.onhand < p.rop && p.status === 'ขาย').length;
  const resTotal = all.reduce((a, p) => a + p.res, 0);
  const dmgTotal = all.reduce((a, p) => a + p.dmg, 0);
  const cols = canCost ? 11 : 10;

  return (
    <>
      <div className="ph">
        <div>
          <h1><span className="code">C-01</span>สินค้าและสต็อก</h1>
          <div className="sub">หน่วยนับเป็นแพ็คทุกรายการ · ข้อมูลจากฐานข้อมูลจริง (ตาราง Product)</div>
        </div>
        <div className="act">
          <button className="btn" onClick={() => exportCsv(list, canCost)}><Icon n="download" s={16} />ส่งออก Excel</button>
          {canEdit && <button className="btn pri" onClick={() => setModal({ product: null })}><Icon n="plus" s={16} />เพิ่มสินค้า</button>}
        </div>
      </div>

      {msg && <div className="mb12"><div className="alert a-ok"><Icon n="check" /><div className="sp">{msg}</div></div></div>}
      {err && <div className="mb12"><div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></div>}
      {!canCost && <div className="mb12"><div className="alert a-info"><Icon n="info" /><div className="sp">ฝ่ายขาย/ฝ่ายคลังดูข้อมูลสินค้าได้อย่างเดียว ไม่เห็นต้นทุน</div></div></div>}

      <div className="grid g4 mb12">
        <Kpi label="สินค้าทั้งหมด" icon="box" value={`${all.length}`} unit="รายการ" sub={`สถานะขาย ${all.filter((p) => p.status === 'ขาย').length}`} />
        <Kpi label="ใกล้หมด" icon="alert" value={`${lowN}`} unit="รายการ" sub="ต่ำกว่าจุดสั่งซื้อ" red={lowN > 0} />
        <Kpi label="จองแล้วรวม" icon="clip" value={fi(resTotal)} unit="แพ็ค" sub="รอส่งให้ลูกค้า" />
        <Kpi label="คลังชำรุด" icon="trash" value={fi(dmgTotal)} unit="แพ็ค" sub="รอส่งคืน/ตัดจำหน่าย" />
      </div>

      <div className="card">
        <div className="card-b row wrap">
          <div className="f sp" style={{ minWidth: 220 }}><label>ค้นหา</label>
            <input className="in" placeholder="รหัสหรือชื่อสินค้า" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="f" style={{ width: 220 }}><label>หมวดหมู่</label>
            <select className="in" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">ทุกหมวดหมู่</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="f" style={{ width: 160 }}><label>สถานะ</label>
            <select className="in" value={st} onChange={(e) => setSt(e.target.value)}>
              <option value="">ทั้งหมด</option><option>ขาย</option><option>เลิกจำหน่าย</option></select></div>
          <label className="chk" style={{ alignSelf: 'end', height: 36 }}>
            <input type="checkbox" checked={low} onChange={(e) => setLow(e.target.checked)} /> เฉพาะสินค้าใกล้หมด</label>
        </div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr>
            <th>รหัส</th><th>ชื่อสินค้า</th><th>หมวดหมู่</th>
            <th className="num">คงเหลือ</th><th className="num">จองแล้ว</th><th className="num">พร้อมขาย</th>
            <th className="num">คลังชำรุด</th><th className="num">จุดสั่งซื้อ</th>
            {canCost && <th className="num">ต้นทุน/แพ็ค</th>}<th>สถานะ</th>{canEdit && <th />}
          </tr></thead>
          <tbody>
            {loading && <tr><td colSpan={cols + (canEdit ? 1 : 0)}><div className="empty">กำลังโหลดข้อมูล…</div></td></tr>}
            {!loading && list.map((p) => (
              <tr key={p.id}>
                <td className="b">{p.id}</td>
                <td>{p.name} {p.onhand < p.rop && <span className="badge b-err">ใกล้หมด</span>}
                  <div className="hint">1 แพ็ค = {p.per}{p.note ? ` · ${p.note}` : ''}</div></td>
                <td>{p.cat}</td>
                <td className={`num ${p.onhand < p.rop ? 'red b' : ''}`}>{p.onhand}</td>
                <td className="num">{p.res}</td><td className="num b">{p.avail}</td>
                <td className="num">{p.dmg}</td><td className="num">{p.rop}</td>
                {canCost && <td className="num">{fmt(p.cost)}</td>}
                <td><span className={`badge ${p.status === 'ขาย' ? 'b-ok' : 'b-gray'}`}>{p.status}</span></td>
                {canEdit && <td><button className="btn sm" onClick={() => setModal({ product: p })}><Icon n="edit" s={14} />แก้ไข</button></td>}
              </tr>
            ))}
            {!loading && !err && list.length === 0 && <tr><td colSpan={cols + (canEdit ? 1 : 0)}><div className="empty">ไม่พบสินค้าตามตัวกรอง</div></td></tr>}
          </tbody>
        </table></div>
        <div className="card-b hint">แสดง {list.length} จาก {all.length} รายการ · หน่วย: แพ็ค</div>
      </div>

      {modal && (
        <ProductModal product={modal.product} cats={cats} canSeeCost={canCost} nextId={nextProductId(all)}
          onClose={() => setModal(null)} onSaved={onSaved} />
      )}
    </>
  );
}

function Kpi({ label, value, unit, sub, icon, red }: { label: string; value: string; unit?: string; sub: string; icon: string; red?: boolean }) {
  return (
    <div className="kpi">
      <div className="k-ic"><Icon n={icon} s={20} /></div>
      <div className="k-l">{label}</div>
      <div className="k-v"><span className={red ? 'red' : ''}>{value}</span> {unit && <small>{unit}</small>}</div>
      <div className="k-s">{sub}</div>
    </div>
  );
}
