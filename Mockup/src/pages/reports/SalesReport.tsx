/** D-01 รายงานการขาย (รายเดือน / รายปี) */
import { useMemo, useState } from 'react';
import { AreaChart } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { Card, Kpi, PageHeader, Seg } from '../../components/ui';
import { MONTH12, REPORT_YEARS, SALES_BY_YEAR } from '../../data/reports';
import { exportXlsx } from '../../lib/excel';
import { fi, fmt, r2 } from '../../lib/format';
import { toast } from '../../store';

export default function SalesReport() {
  const [year, setYear] = useState('2569');
  const [month, setMonth] = useState<'all' | number>('all');
  const [series, setSeries] = useState<'sales' | 'orders'>('sales');

  const rows = SALES_BY_YEAR[year];
  const prev = SALES_BY_YEAR[String(+year - 1)];
  const active = rows.filter((r) => r.sales > 0 || r.orders > 0); // เดือนที่มียอด (ตัดเดือนอนาคต)

  const totalSales = active.reduce((a, r) => a + r.sales, 0);
  const totalOrders = active.reduce((a, r) => a + r.orders, 0);
  const avg = totalOrders ? r2(totalSales / totalOrders) : 0;
  const prevTotal = prev ? prev.reduce((a, r) => a + r.sales, 0) : 0;
  const yoy = prevTotal ? r2(((totalSales - prevTotal) / prevTotal) * 100) : 0;
  const best = active.reduce((a, r) => (r.sales > a.sales ? r : a), active[0] ?? { m: 0, sales: 0, orders: 0 });

  const chart = useMemo(() => {
    const labels = active.map((r) => MONTH12[r.m]);
    const data = active.map((r) => (series === 'sales' ? r.sales : r.orders));
    return { labels, data };
  }, [active, series]);

  const shown = month === 'all' ? rows : rows.filter((r) => r.m === month);

  const onExport = () => {
    const cols = [
      { key: 'month', label: 'เดือน', width: 14 },
      { key: 'sales', label: 'ยอดขาย (บาท)', width: 16 },
      { key: 'orders', label: 'จำนวนออเดอร์', width: 14 },
      { key: 'avg', label: 'เฉลี่ย/ออเดอร์', width: 14 },
      ...(prev ? [{ key: 'prev', label: `ยอดขายปี ${+year - 1}`, width: 16 }, { key: 'pct', label: 'เทียบ % (YoY)', width: 13 }] : []),
    ];
    const body = shown.map((r) => {
      const pv = prev ? prev.find((x) => x.m === r.m)?.sales ?? 0 : 0;
      const future = r.sales === 0 && r.orders === 0;
      return {
        month: `${MONTH12[r.m]} ${year}`,
        sales: future ? '' : r.sales,
        orders: future ? '' : r.orders,
        avg: future || !r.orders ? '' : r2(r.sales / r.orders),
        prev: pv || '',
        pct: future || !pv ? '' : r2(((r.sales - pv) / pv) * 100),
      };
    });
    if (month === 'all') body.push({ month: 'รวมทั้งปี', sales: totalSales, orders: totalOrders, avg, prev: prevTotal || '', pct: prev ? yoy : '' });
    exportXlsx(`รายงานการขาย_${year}.xlsx`, [{
      name: `ยอดขาย ${year}`, cols, rows: body,
      title: `รายงานการขาย ปี ${year}`,
      meta: [`ช่วง: ${month === 'all' ? 'ทั้งปี (12 เดือน)' : `${MONTH12[month as number]} ${year}`} · หน่วยยอดขาย: บาท (ไม่รวม VAT)`, 'โรงงานทรัพย์มั่งคั่ง'],
    }]);
    toast(`ส่งออก Excel แล้ว: รายงานการขาย_${year}.xlsx`);
  };

  return (
    <>
      <PageHeader code="D-01" title="รายงานการขาย" sub="สรุปยอดขายและจำนวนออเดอร์ รายเดือน/รายปี · หน่วยยอดขาย: บาท (ไม่รวม VAT)"
        actions={<>
          <button className="btn" onClick={onExport}><Icon n="download" s={16} />ส่งออก Excel</button>
          <button className="btn" onClick={() => toast('เตรียมพิมพ์รายงานการขาย ' + year)}><Icon n="printer" s={16} />พิมพ์</button>
        </>} />

      <div className="card mb12"><div className="card-b row wrap">
        <div className="f" style={{ width: 160 }}><label>ปี (พ.ศ.)</label>
          <select className="in" value={year} onChange={(e) => setYear(e.target.value)}>{REPORT_YEARS.map((y) => <option key={y}>{y}</option>)}</select></div>
        <div className="f" style={{ width: 200 }}><label>เดือน</label>
          <select className="in" value={String(month)} onChange={(e) => setMonth(e.target.value === 'all' ? 'all' : +e.target.value)}>
            <option value="all">ทั้งปี (12 เดือน)</option>
            {MONTH12.map((lbl, i) => <option key={i} value={i}>{lbl} {year}</option>)}
          </select></div>
        <div className="hint" style={{ alignSelf: 'end', paddingBottom: 8 }}>แสดงข้อมูลปี {year}{prev ? ` เทียบปี ${+year - 1}` : ''}</div>
      </div></div>

      <div className="grid g4 mb12">
        <Kpi dark label={`ยอดขายรวมปี ${year}`} icon="chart" value={fmt(totalSales)} sub={prev ? <><span className={yoy >= 0 ? 'up' : 'down'}>{yoy >= 0 ? '↑' : '↓'} {Math.abs(yoy)}%</span> เทียบปี {+year - 1}</> : 'ไม่มีข้อมูลปีก่อน'} />
        <Kpi label="จำนวนออเดอร์" icon="doc" value={<>{fi(totalOrders)} <small>ออเดอร์</small></>} sub={`${active.length} เดือนที่มียอดขาย`} />
        <Kpi label="เฉลี่ยต่อออเดอร์" icon="cash" value={fmt(avg)} sub="ยอดขาย ÷ จำนวนออเดอร์" />
        <Kpi label="เดือนที่ขายดีที่สุด" icon="check" value={best ? MONTH12[best.m] : '–'} sub={best ? `${fmt(best.sales)} บาท` : '–'} />
      </div>

      <div className="card mb12">
        <div className="card-h"><h3><Icon n="chart" />แนวโน้มรายเดือน · ปี {year}</h3>
          <div className="r"><Seg value={series} onChange={setSeries} options={[['sales', 'ยอดขาย'], ['orders', 'ออเดอร์']]} /></div></div>
        <div className="card-b">
          {chart.data.length > 1
            ? <AreaChart key={series + year} labels={chart.labels} data={chart.data} label={`กราฟ${series === 'sales' ? 'ยอดขาย' : 'จำนวนออเดอร์'}รายเดือน ปี ${year}`} unit={series === 'sales' ? 'บาท' : 'ออเดอร์'} money={series === 'sales'} />
            : <div className="empty">ยังมีข้อมูลไม่พอสำหรับวาดกราฟ</div>}
        </div>
      </div>

      <Card title={<><Icon n="doc" />ตารางยอดขายรายเดือน</>} body={false}>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>เดือน</th><th className="num">ยอดขาย (บาท)</th><th className="num">จำนวนออเดอร์</th><th className="num">เฉลี่ย/ออเดอร์</th>{prev && <th className="num">ปีก่อน</th>}{prev && <th className="num">เทียบ %</th>}</tr></thead>
          <tbody>
            {shown.map((r) => {
              const pv = prev ? prev.find((x) => x.m === r.m)?.sales ?? 0 : 0;
              const pct = pv ? r2(((r.sales - pv) / pv) * 100) : 0;
              const a = r.orders ? r2(r.sales / r.orders) : 0;
              const future = r.sales === 0 && r.orders === 0;
              return (
                <tr key={r.m}>
                  <td className="b">{MONTH12[r.m]} {year}</td>
                  <td className="num">{future ? <span className="hint">ยังไม่สิ้นงวด</span> : fmt(r.sales)}</td>
                  <td className="num">{future ? '–' : fi(r.orders)}</td>
                  <td className="num">{future ? '–' : fmt(a)}</td>
                  {prev && <td className="num hint">{fmt(pv)}</td>}
                  {prev && <td className={`num ${pct >= 0 ? 'up' : 'down'}`}>{future ? '–' : `${pct >= 0 ? '↑' : '↓'} ${Math.abs(pct)}%`}</td>}
                </tr>
              );
            })}
          </tbody>
          {month === 'all' && (
            <tfoot><tr className="sum"><td className="b">รวมทั้งปี</td><td className="num b">{fmt(totalSales)}</td><td className="num b">{fi(totalOrders)}</td><td className="num b">{fmt(avg)}</td>{prev && <td className="num hint">{fmt(prevTotal)}</td>}{prev && <td className={`num b ${yoy >= 0 ? 'up' : 'down'}`}>{yoy >= 0 ? '↑' : '↓'} {Math.abs(yoy)}%</td>}</tr></tfoot>
          )}
        </table></div>
        <div className="card-b hint">* ยอดขายไม่รวมภาษีมูลค่าเพิ่ม · เดือน ธ.ค. {year} ยังไม่สิ้นงวด (ข้อมูลสาธิต)</div>
      </Card>
    </>
  );
}
