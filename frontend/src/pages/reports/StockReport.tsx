/** D-02 รายงานสินค้าในสต็อก (snapshot) — ดึงจาก GET /api/reports/stock */
import { useEffect, useMemo, useState } from 'react';
import { ApiError, getStockReport, type StockReport as ST } from '../../api';
import { Icon } from '../../components/Icon';
import { downloadCsv } from '../../lib/csv';
import { fi, fmt } from '../../lib/format';

export default function StockReport() {
  const [d, setD] = useState<ST | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState('');
  const [st, setSt] = useState('');
  const [low, setLow] = useState(false);

  useEffect(() => {
    let alive = true; setLoading(true); setErr('');
    getStockReport()
      .then((x) => { if (alive) setD(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const canCost = !!d?.canCost;
  const cats = useMemo(() => [...new Set((d?.rows ?? []).map((p) => p.cat))], [d]);
  const list = (d?.rows ?? []).filter((p) => (!cat || p.cat === cat) && (!st || p.status === st) && (!low || p.onhand < p.rop));

  const head = (
    <div className="ph">
      <div><h1><span className="code">D-02</span>รายงานสินค้าในสต็อก</h1>
        <div className="sub">ภาพรวมสินค้าคงคลัง · หน่วย: แพ็ค · ข้อมูลจากฐานข้อมูลจริง</div></div>
      <div className="act"><button className="btn" disabled={!d} onClick={() => d && onExport(list, canCost)}><Icon n="download" s={16} />Export Excel (.csv)</button></div>
    </div>
  );
  if (loading) return <>{head}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err || !d) return <>{head}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err || 'ไม่มีข้อมูล'}</div></div></>;

  const t = d.totals;
  return (
    <>{head}
      {!canCost && <div className="mb12"><div className="alert a-info"><Icon n="info" /><div className="sp">ตำแหน่งของคุณดูรายงานสต็อกได้ แต่ไม่เห็นต้นทุนและมูลค่าคงคลัง</div></div></div>}
      <div className={`grid ${canCost ? 'g5' : 'g4'} mb12`}>
        <Kpi dark label="สินค้าทั้งหมด" icon="box" value={`${t.items}`} unit="รายการ" sub="ในระบบ" />
        <Kpi label="คงเหลือรวม" icon="inbox" value={fi(t.onhand)} unit="แพ็ค" sub={`จองแล้ว ${fi(t.reserved)} แพ็ค`} />
        <Kpi label="สินค้าใกล้หมด" icon="alert" value={`${t.low}`} unit="รายการ" sub="ต่ำกว่าจุดสั่งซื้อ" red={t.low > 0} />
        <Kpi label="คลังชำรุด" icon="trash" value={fi(t.damaged)} unit="แพ็ค" sub="รอส่งคืน/ตัดจำหน่าย" />
        {canCost && <Kpi label="มูลค่าคงคลัง" icon="cash" value={fmt(t.stockValue ?? 0)} sub="ตามต้นทุน (บาท)" />}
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
          <thead><tr><th>รหัส</th><th>ชื่อสินค้า</th><th>หมวดหมู่</th>
            <th className="num">คงเหลือ</th><th className="num">จองแล้ว</th><th className="num">พร้อมขาย</th><th className="num">ชำรุด</th><th className="num">จุดสั่งซื้อ</th>
            {canCost && <th className="num">ต้นทุน/แพ็ค</th>}{canCost && <th className="num">มูลค่าคงคลัง</th>}<th>สถานะ</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td className="b">{p.id}</td>
                <td>{p.name} {p.onhand < p.rop && <span className="badge b-err">ใกล้หมด</span>}<div className="hint">1 แพ็ค = {p.per}</div></td>
                <td>{p.cat}</td>
                <td className={`num ${p.onhand < p.rop ? 'red b' : ''}`}>{p.onhand}</td>
                <td className="num">{p.res}</td><td className="num b">{p.avail}</td><td className="num">{p.dmg}</td><td className="num">{p.rop}</td>
                {canCost && <td className="num">{fmt(p.cost ?? 0)}</td>}{canCost && <td className="num">{fmt(p.value ?? 0)}</td>}
                <td><span className={`badge ${p.status === 'ขาย' ? 'b-ok' : 'b-gray'}`}>{p.status}</span></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={canCost ? 11 : 9}><div className="empty">ไม่พบสินค้าตามตัวกรอง</div></td></tr>}
          </tbody>
          <tfoot><tr>
            <td className="b" colSpan={3}>รวม {list.length} รายการ</td>
            <td className="num">{fi(list.reduce((a, p) => a + p.onhand, 0))}</td>
            <td className="num">{fi(list.reduce((a, p) => a + p.res, 0))}</td>
            <td className="num">{fi(list.reduce((a, p) => a + p.avail, 0))}</td>
            <td className="num">{fi(list.reduce((a, p) => a + p.dmg, 0))}</td><td />
            {canCost && <td />}{canCost && <td className="num">{fmt(list.reduce((a, p) => a + (p.value ?? 0), 0))}</td>}<td />
          </tr></tfoot>
        </table></div>
        <div className="card-b hint">แสดง {list.length} จาก {d.rows.length} รายการ · หน่วย: แพ็ค</div>
      </div>
    </>
  );
}

function onExport(rows: ST['rows'], canCost: boolean) {
  const headers = ['รหัส', 'ชื่อสินค้า', 'หมวดหมู่', 'คงเหลือ', 'จองแล้ว', 'พร้อมขาย', 'ชำรุด', 'จุดสั่งซื้อ',
    ...(canCost ? ['ต้นทุน/แพ็ค', 'มูลค่าคงคลัง'] : []), 'สถานะ'];
  const body = rows.map((p) => [p.id, p.name, p.cat, p.onhand, p.res, p.avail, p.dmg, p.rop,
    ...(canCost ? [p.cost ?? 0, p.value ?? 0] : []), p.status]);
  downloadCsv('รายงานสินค้าในสต็อก', headers, body);
}

function Kpi({ label, value, unit, sub, icon, dark, red }: { label: string; value: string; unit?: string; sub: string; icon: string; dark?: boolean; red?: boolean }) {
  return (
    <div className={`kpi ${dark ? 'dark' : ''}`}>
      <div className="k-ic"><Icon n={icon} s={20} /></div>
      <div className="k-l">{label}</div>
      <div className="k-v"><span className={red ? 'red' : ''}>{value}</span> {unit && <small>{unit}</small>}</div>
      <div className="k-s">{sub}</div>
    </div>
  );
}
