/** D-04 รายงานสินค้าใกล้หมด (ต่ำกว่าจุดสั่งซื้อ) — ใช้ GET /api/products */
import { useEffect, useMemo, useState } from 'react';
import { ApiError, listProducts, type Product } from '../../api';
import { Icon } from '../../components/Icon';
import { downloadCsv } from '../../lib/csv';
import { fi } from '../../lib/format';

export default function LowStock() {
  const [all, setAll] = useState<Product[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true; setLoading(true); setErr('');
    listProducts()
      .then((x) => { if (alive) setAll(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const low = useMemo(() => all.filter((p) => p.onhand < p.rop && p.status === 'ขาย')
    .sort((a, b) => (a.onhand - a.rop) - (b.onhand - b.rop)), [all]);

  const head = (
    <div className="ph">
      <div><h1><span className="code">D-04</span>รายงานสินค้าใกล้หมด</h1>
        <div className="sub">สินค้าสถานะ "ขาย" ที่คงเหลือต่ำกว่าจุดสั่งซื้อ · ควรเติมสต็อก · หน่วย: แพ็ค</div></div>
      <div className="act"><button className="btn" disabled={!low.length} onClick={() => onExport(low)}><Icon n="download" s={16} />Export Excel (.csv)</button></div>
    </div>
  );
  if (loading) return <>{head}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err) return <>{head}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></>;

  const needTotal = low.reduce((a, p) => a + Math.max(0, p.rop - p.onhand), 0);
  return (
    <>{head}
      <div className="grid g2 mb12">
        <div className="kpi dark"><div className="k-ic"><Icon n="alert" s={20} /></div>
          <div className="k-l">สินค้าใกล้หมด</div><div className="k-v">{low.length} <small>รายการ</small></div>
          <div className="k-s">ต่ำกว่าจุดสั่งซื้อ</div></div>
        <div className="kpi"><div className="k-ic"><Icon n="box" s={20} /></div>
          <div className="k-l">ควรเติมอย่างน้อย</div><div className="k-v">{fi(needTotal)} <small>แพ็ค</small></div>
          <div className="k-s">เพื่อให้ถึงจุดสั่งซื้อ</div></div>
      </div>

      <div className="card">
        <div className="card-h"><h3><Icon n="clip" />รายการสินค้าที่ต้องสั่งเพิ่ม</h3></div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>รหัส</th><th>สินค้า</th><th>หมวดหมู่</th><th className="num">คงเหลือ</th><th className="num">จุดสั่งซื้อ</th><th className="num">ขาด</th></tr></thead>
          <tbody>
            {low.map((p) => (
              <tr key={p.id}>
                <td className="b">{p.id}</td>
                <td>{p.name}<div className="hint">1 แพ็ค = {p.per}</div></td>
                <td>{p.cat}</td>
                <td className="num red b">{fi(p.onhand)}</td>
                <td className="num">{fi(p.rop)}</td>
                <td className="num b">{fi(Math.max(0, p.rop - p.onhand))}</td>
              </tr>
            ))}
            {low.length === 0 && <tr><td colSpan={6}><div className="empty">ไม่มีสินค้าต่ำกว่าจุดสั่งซื้อ 🎉</div></td></tr>}
          </tbody>
          <tfoot><tr><td className="b" colSpan={5}>รวมที่ควรเติม</td><td className="num b">{fi(needTotal)}</td></tr></tfoot>
        </table></div>
      </div>
    </>
  );
}

function onExport(low: Product[]) {
  const headers = ['รหัส', 'สินค้า', 'หมวดหมู่', 'คงเหลือ', 'จุดสั่งซื้อ', 'ขาด (แพ็ค)'];
  const rows = low.map((p) => [p.id, p.name, p.cat, p.onhand, p.rop, Math.max(0, p.rop - p.onhand)]);
  rows.push(['', 'รวมที่ควรเติม', '', '', '', low.reduce((a, p) => a + Math.max(0, p.rop - p.onhand), 0)]);
  downloadCsv('รายงานสินค้าใกล้หมด', headers, rows);
}
