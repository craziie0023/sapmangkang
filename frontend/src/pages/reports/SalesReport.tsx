/** D-01 รายงานการขาย (รายเดือน/รายปี) — ดึงจาก GET /api/reports/sales */
import { useEffect, useState, type ReactNode } from 'react';
import { ApiError, getSalesReport, type SalesReport as SR } from '../../api';
import { AreaChart } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { downloadCsv } from '../../lib/csv';
import { fi, fmt } from '../../lib/format';

const YEARS = [2569, 2568, 2567];

export default function SalesReport() {
  const [year, setYear] = useState(2569);
  const [series, setSeries] = useState<'sales' | 'orders'>('sales');
  const [d, setD] = useState<SR | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true; setLoading(true); setErr('');
    getSalesReport(year)
      .then((x) => { if (alive) setD(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [year]);

  const head = (
    <div className="ph">
      <div><h1><span className="code">D-01</span>รายงานการขาย</h1>
        <div className="sub">สรุปยอดขายและจำนวนออเดอร์ รายเดือน/รายปี · หน่วย: บาท (ไม่รวม VAT)</div></div>
      <div className="act">
        <button className="btn" disabled={!d} onClick={() => d && onExport(d, year)}><Icon n="download" s={16} />Export Excel (.csv)</button>
      </div>
    </div>
  );

  const yearPick = (
    <div className="card mb12"><div className="card-b row wrap">
      <div className="f" style={{ width: 160 }}><label>ปี (พ.ศ.)</label>
        <select className="in" value={year} onChange={(e) => setYear(Number(e.target.value))}>{YEARS.map((y) => <option key={y} value={y}>{y}</option>)}</select></div>
    </div></div>
  );

  if (loading) return <>{head}{yearPick}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err || !d) return <>{head}{yearPick}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err || 'ไม่มีข้อมูล'}</div></div></>;

  const active = d.rows.filter((r) => !r.future);
  const chartLabels = active.map((r) => r.label);
  const chartData = active.map((r) => (series === 'sales' ? r.sales : r.orders));

  return (
    <>{head}{yearPick}
      <div className="grid g4 mb12">
        <Kpi dark label={`ยอดขายรวมปี ${year}`} icon="chart" value={fmt(d.totals.sales)}
          sub={d.hasPrev ? <><span className={d.totals.yoy >= 0 ? 'up' : 'down'}>{d.totals.yoy >= 0 ? '↑' : '↓'} {Math.abs(d.totals.yoy)}%</span> เทียบปี {year - 1}</> : 'ไม่มีข้อมูลปีก่อน'} />
        <Kpi label="จำนวนออเดอร์" icon="doc" value={fi(d.totals.orders)} unit="ออเดอร์" sub={`${active.length} เดือนที่มียอดขาย`} />
        <Kpi label="เฉลี่ยต่อออเดอร์" icon="cash" value={fmt(d.totals.avg)} sub="ยอดขาย ÷ จำนวนออเดอร์" />
        <Kpi label="เดือนขายดีที่สุด" icon="check" value={d.best?.label ?? '–'} sub={d.best ? `${fmt(d.best.sales)} บาท` : '–'} />
      </div>

      <div className="card mb12">
        <div className="card-h"><h3><Icon n="chart" />แนวโน้มรายเดือน · ปี {year}</h3>
          <div className="r"><Seg value={series} onChange={setSeries} /></div></div>
        <div className="card-b">
          {chartData.length > 1
            ? <AreaChart key={series + year} labels={chartLabels} data={chartData}
                label={`กราฟ${series === 'sales' ? 'ยอดขาย' : 'จำนวนออเดอร์'} ปี ${year}`}
                unit={series === 'sales' ? 'บาท' : 'ออเดอร์'} money={series === 'sales'} />
            : <div className="empty">ข้อมูลไม่พอวาดกราฟ</div>}
        </div>
      </div>

      <div className="card">
        <div className="card-h"><h3><Icon n="doc" />ตารางยอดขายรายเดือน</h3></div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>เดือน</th><th className="num">ยอดขาย (บาท)</th><th className="num">จำนวนออเดอร์</th><th className="num">เฉลี่ย/ออเดอร์</th>
            {d.hasPrev && <th className="num">ปีก่อน</th>}{d.hasPrev && <th className="num">เทียบ %</th>}</tr></thead>
          <tbody>
            {d.rows.map((r) => (
              <tr key={r.m}>
                <td className="b">{r.label} {year}</td>
                <td className="num">{r.future ? <span className="hint">ยังไม่สิ้นงวด</span> : fmt(r.sales)}</td>
                <td className="num">{r.future ? '–' : fi(r.orders)}</td>
                <td className="num">{r.future ? '–' : fmt(r.avg)}</td>
                {d.hasPrev && <td className="num hint">{fmt(r.prev)}</td>}
                {d.hasPrev && <td className={`num ${r.pct >= 0 ? 'up' : 'down'}`}>{r.future ? '–' : `${r.pct >= 0 ? '↑' : '↓'} ${Math.abs(r.pct)}%`}</td>}
              </tr>
            ))}
          </tbody>
          <tfoot><tr>
            <td className="b">รวมทั้งปี</td><td className="num b">{fmt(d.totals.sales)}</td><td className="num b">{fi(d.totals.orders)}</td><td className="num b">{fmt(d.totals.avg)}</td>
            {d.hasPrev && <td className="num hint">{fmt(d.totals.prevTotal)}</td>}
            {d.hasPrev && <td className={`num b ${d.totals.yoy >= 0 ? 'up' : 'down'}`}>{d.totals.yoy >= 0 ? '↑' : '↓'} {Math.abs(d.totals.yoy)}%</td>}
          </tr></tfoot>
        </table></div>
        <div className="card-b hint">* ยอดขายไม่รวมภาษีมูลค่าเพิ่ม · เดือน ธ.ค. {year} ยังไม่สิ้นงวด</div>
      </div>
    </>
  );
}

function onExport(d: SR, year: number) {
  const headers = ['เดือน', 'ยอดขาย (บาท)', 'จำนวนออเดอร์', 'เฉลี่ย/ออเดอร์',
    ...(d.hasPrev ? [`ยอดขายปี ${year - 1}`, 'เทียบ % (YoY)'] : [])];
  const rows = d.rows.map((r) => [
    `${r.label} ${year}`, r.future ? '' : r.sales, r.future ? '' : r.orders, r.future ? '' : r.avg,
    ...(d.hasPrev ? [r.prev || '', r.future ? '' : r.pct] : []),
  ]);
  rows.push(['รวมทั้งปี', d.totals.sales, d.totals.orders, d.totals.avg,
    ...(d.hasPrev ? [d.totals.prevTotal || '', d.totals.yoy] : [])]);
  downloadCsv(`รายงานการขาย_${year}`, headers, rows);
}

function Kpi({ label, value, unit, sub, icon, dark }: { label: string; value: string; unit?: string; sub: ReactNode; icon: string; dark?: boolean }) {
  return (
    <div className={`kpi ${dark ? 'dark' : ''}`}>
      <div className="k-ic"><Icon n={icon} s={20} /></div>
      <div className="k-l">{label}</div>
      <div className="k-v">{value} {unit && <small>{unit}</small>}</div>
      <div className="k-s">{sub}</div>
    </div>
  );
}

function Seg({ value, onChange }: { value: 'sales' | 'orders'; onChange: (v: 'sales' | 'orders') => void }) {
  return (
    <div className="seg" role="radiogroup">
      {([['sales', 'ยอดขาย'], ['orders', 'ออเดอร์']] as const).map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}
