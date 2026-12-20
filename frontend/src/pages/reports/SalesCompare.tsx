/** D-01b รายงานเปรียบเทียบยอดขายย้อนหลัง 3 ปี — ดึงจาก GET /api/reports/compare */
import { useEffect, useState } from 'react';
import { ApiError, getSalesCompare, type SalesCompare as SC } from '../../api';
import { Icon } from '../../components/Icon';
import { downloadCsv } from '../../lib/csv';
import { fi, fmt } from '../../lib/format';

export default function SalesCompare() {
  const [d, setD] = useState<SC | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true; setLoading(true); setErr('');
    getSalesCompare(3)
      .then((x) => { if (alive) setD(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const head = (
    <div className="ph">
      <div><h1><span className="code">D-01b</span>เปรียบเทียบยอดขายย้อนหลัง 3 ปี</h1>
        <div className="sub">สรุปยอดขาย/ออเดอร์รายปี และเทียบการเติบโต (YoY) · หน่วย: บาท (ไม่รวม VAT)</div></div>
      <div className="act"><button className="btn" disabled={!d} onClick={() => d && onExport(d)}><Icon n="download" s={16} />Export Excel (.csv)</button></div>
    </div>
  );
  if (loading) return <>{head}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err || !d) return <>{head}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err || 'ไม่มีข้อมูล'}</div></div></>;

  const years = d.years;                       // เก่า→ใหม่
  const latest = years[years.length - 1];
  const grand = years.reduce((a, y) => a + y.total, 0);

  return (
    <>{head}
      <div className="grid g4 mb12">
        {years.map((y, i) => (
          <div className={`kpi ${i === years.length - 1 ? 'dark' : ''}`} key={y.year}>
            <div className="k-ic"><Icon n="chart" s={20} /></div>
            <div className="k-l">ยอดขายรวมปี {y.year}</div>
            <div className="k-v">{fmt(y.total)}</div>
            <div className="k-s">{y.yoy === null ? `${fi(y.orders)} ออเดอร์` : <><span className={y.yoy >= 0 ? 'up' : 'down'}>{y.yoy >= 0 ? '↑' : '↓'} {Math.abs(y.yoy)}%</span> เทียบปีก่อน</>}</div>
          </div>
        ))}
        <div className="kpi">
          <div className="k-ic"><Icon n="cash" s={20} /></div>
          <div className="k-l">เฉลี่ย/ออเดอร์ (ปี {latest.year})</div>
          <div className="k-v">{fmt(latest.avg)}</div>
          <div className="k-s">{fi(latest.orders)} ออเดอร์</div>
        </div>
      </div>

      <div className="card mb12">
        <div className="card-h"><h3><Icon n="doc" />สรุปรายปี</h3></div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>ปี (พ.ศ.)</th><th className="num">ยอดขายรวม (บาท)</th><th className="num">จำนวนออเดอร์</th><th className="num">เฉลี่ย/ออเดอร์</th><th className="num">เทียบปีก่อน (YoY)</th></tr></thead>
          <tbody>
            {years.map((y) => (
              <tr key={y.year}>
                <td className="b">{y.year}</td>
                <td className="num">{fmt(y.total)}</td>
                <td className="num">{fi(y.orders)}</td>
                <td className="num">{fmt(y.avg)}</td>
                <td className={`num ${y.yoy === null ? 'hint' : y.yoy >= 0 ? 'up' : 'down'}`}>{y.yoy === null ? '–' : `${y.yoy >= 0 ? '↑' : '↓'} ${Math.abs(y.yoy)}%`}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td className="b">รวม 3 ปี</td><td className="num b">{fmt(grand)}</td>
            <td className="num b">{fi(years.reduce((a, y) => a + y.orders, 0))}</td><td /><td /></tr></tfoot>
        </table></div>
      </div>

      <div className="card">
        <div className="card-h"><h3><Icon n="chart" />ยอดขายรายเดือนเทียบปี (บาท)</h3></div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>เดือน</th>{years.map((y) => <th key={y.year} className="num">{y.year}</th>)}</tr></thead>
          <tbody>
            {d.labels.map((lb, mo) => (
              <tr key={lb}>
                <td className="b">{lb}</td>
                {years.map((y) => <td key={y.year} className="num">{y.months[mo] ? fmt(y.months[mo]) : <span className="hint">–</span>}</td>)}
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td className="b">รวม</td>{years.map((y) => <td key={y.year} className="num b">{fmt(y.total)}</td>)}</tr></tfoot>
        </table></div>
        <div className="card-b hint">* เดือนที่ยังไม่สิ้นงวดจะยังไม่มีตัวเลข</div>
      </div>
    </>
  );
}

function onExport(d: SC) {
  const headers = ['เดือน', ...d.years.map((y) => `ปี ${y.year} (บาท)`)];
  const rows: (string | number)[][] = d.labels.map((lb, mo) => [lb, ...d.years.map((y) => y.months[mo] || '')]);
  rows.push(['รวมทั้งปี', ...d.years.map((y) => y.total)]);
  rows.push(['จำนวนออเดอร์', ...d.years.map((y) => y.orders)]);
  downloadCsv('เปรียบเทียบยอดขาย_3ปี', headers, rows);
}
