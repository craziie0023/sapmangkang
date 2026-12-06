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
