/** D-03 รายงานความเคลื่อนไหวสต็อก (รายเดือน) — ดึงจาก GET /api/reports/movement */
import { useEffect, useState } from 'react';
import { ApiError, getMovementMonths, getMovementReport, type MoveMonth, type MovementReport as MR } from '../../api';
import { Icon } from '../../components/Icon';
import { downloadCsv } from '../../lib/csv';
import { fi } from '../../lib/format';

const TYPE_BADGE: Record<string, string> = {
  'รับเข้า': 'b-ok', 'จ่ายออก': 'b-info', 'ส่งคืน': 'b-warn', 'ปรับปรุง': 'b-gray', 'ชำรุด': 'b-err',
};

export default function StockMovement() {
  const [months, setMonths] = useState<MoveMonth[]>([]);
  const [mk, setMk] = useState('');
  const [d, setD] = useState<MR | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMovementMonths().then((ms) => { setMonths(ms); if (ms.length) setMk(ms[0].key); })
      .catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดรายการเดือนไม่สำเร็จ'));
  }, []);

  useEffect(() => {
    if (!mk) return;
    let alive = true; setLoading(true); setErr('');
    getMovementReport(mk)
      .then((x) => { if (alive) setD(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [mk]);

  const head = (
    <div className="ph">
      <div><h1><span className="code">D-03</span>รายงานความเคลื่อนไหวสต็อก</h1>
        <div className="sub">สรุปรับเข้า–จ่ายออก–ปรับปรุง ของสินค้าแต่ละเดือน (Stock movement) · ยอดยกมาจากคงเหลือสิ้นเดือนก่อนอัตโนมัติ · หน่วย: แพ็ค</div></div>
      <div className="act"><button className="btn" disabled={!d} onClick={() => d && onExport(d)}><Icon n="download" s={16} />Export Excel (.csv)</button></div>
    </div>
  );
  const pick = (
    <div className="card mb12"><div className="card-b row wrap">
      <div className="f" style={{ width: 240 }}><label>เดือน</label>
        <select className="in" value={mk} onChange={(e) => setMk(e.target.value)}>{months.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}</select></div>
    </div></div>
  );

  if (loading || !d) return <>{head}{pick}{err ? <div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div> : <div className="empty">กำลังโหลดข้อมูล…</div>}</>;

  const t = d.totals;
  const otherTot = d.perProduct.reduce((s, r) => s + r.other, 0);
  return (
    <>{head}{pick}
      <div className="grid g4 mb12">
        <Kpi dark label="รับเข้ารวม" icon="inbox" value={fi(t.in)} unit="แพ็ค" sub="ใบรับสินค้า (GR)" />
        <Kpi label="จ่ายออกรวม" icon="truck" value={fi(t.out)} unit="แพ็ค" sub="ส่งสินค้า (DN)" />
        <Kpi label="ชำรุด/ตัดออก" icon="trash" value={fi(t.damaged)} unit="แพ็ค" sub="เคลมชำรุด" red={t.damaged > 0} />
        <Kpi label="รายการเคลื่อนไหว" icon="history" value={`${t.count}`} unit="รายการ" sub={d.label} />
      </div>

      <div className="card mb12">
        <div className="card-h"><h3><Icon n="box" />สรุปต่อสินค้า · {d.label}</h3>
          <div className="r hint">{d.prevLabel ? `ยกมา = คงเหลือสิ้น${d.prevLabel}` : 'ยกมา = ยอดตั้งต้นของงวดแรก'}</div></div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>รหัส</th><th>สินค้า</th><th className="num">ยกมา</th><th className="num">รับเข้า</th><th className="num">จ่ายออก</th><th className="num">ปรับ/ชำรุด</th><th className="num">คงเหลือ</th></tr></thead>
          <tbody>
            {d.perProduct.map((r) => (
              <tr key={r.id}>
                <td className="b">{r.id}</td><td>{r.name}</td>
                <td className="num">{fi(r.open)}</td>
                <td className="num green">{r.in ? '+' + fi(r.in) : '–'}</td>
                <td className="num">{r.out ? '−' + fi(r.out) : '–'}</td>
                <td className={`num ${r.other < 0 ? 'red' : ''}`}>{r.other ? (r.other > 0 ? '+' : '−') + fi(Math.abs(r.other)) : '–'}</td>
                <td className="num b">{fi(r.close)}</td>
              </tr>
            ))}
            {d.perProduct.length === 0 && <tr><td colSpan={7}><div className="empty">ไม่มีความเคลื่อนไหวในเดือนนี้</div></td></tr>}
          </tbody>
          <tfoot><tr>
            <td className="b" colSpan={2}>รวม</td>
            <td className="num b">{fi(t.open)}</td>
            <td className="num green">{t.in ? '+' + fi(t.in) : '–'}</td>
            <td className="num">{t.out ? '−' + fi(t.out) : '–'}</td>
            <td className={`num ${otherTot < 0 ? 'red' : ''}`}>{otherTot ? (otherTot > 0 ? '+' : '−') + fi(Math.abs(otherTot)) : '–'}</td>
            <td className="num b">{fi(t.close)}</td>
          </tr></tfoot>
        </table></div>
        <div className="card-b hint">คงเหลือปลายเดือน = ยกมา + รับเข้า − จ่ายออก ± ปรับ/ชำรุด · ยอดคงเหลือนี้จะยกไปเป็น "ยกมา" ของเดือนถัดไปอัตโนมัติ</div>
      </div>

      <div className="card">
        <div className="card-h"><h3><Icon n="history" />รายการเคลื่อนไหวทั้งหมด · {d.label}</h3></div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>วันที่</th><th>เลขที่เอกสาร</th><th>สินค้า</th><th>ประเภท</th><th className="num">จำนวน (แพ็ค)</th></tr></thead>
          <tbody>
            {d.ledger.map((m, i) => (
              <tr key={i}>
                <td>{m.date}</td><td className="b">{m.doc}</td>
                <td>{m.name} <span className="hint">({m.id})</span></td>
                <td><span className={`badge ${TYPE_BADGE[m.type] ?? 'b-gray'}`}>{m.type}</span></td>
                <td className={`num b ${m.qty < 0 ? 'red' : 'green'}`}>{m.qty > 0 ? '+' : '−'}{fi(Math.abs(m.qty))}</td>
              </tr>
            ))}
            {d.ledger.length === 0 && <tr><td colSpan={5}><div className="empty">ไม่มีรายการเคลื่อนไหว</div></td></tr>}
          </tbody>
        </table></div>
        <div className="card-b hint">+ = รับเข้า/ปรับเพิ่ม · − = จ่ายออก/ชำรุด/ปรับลด</div>
      </div>
    </>
  );
}

function onExport(d: MR) {
  const headers = ['รหัส', 'สินค้า', 'ยกมา', 'รับเข้า', 'จ่ายออก', 'ปรับ/ชำรุด', 'คงเหลือ'];
  const rows: (string | number)[][] = d.perProduct.map((r) => [r.id, r.name, r.open, r.in, r.out, r.other, r.close]);
  const otherTot = d.perProduct.reduce((s, r) => s + r.other, 0);
  rows.push(['', 'รวม', d.totals.open, d.totals.in, d.totals.out, otherTot, d.totals.close]);
  downloadCsv(`ความเคลื่อนไหวสต็อก_${d.period}`, headers, rows);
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
