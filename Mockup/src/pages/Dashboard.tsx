/** A-05 หน้าแรก (Dashboard) แยกตามตำแหน่ง — ลิงก์เฉพาะหน้าหลักที่เหลือ */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Donut } from '../components/Charts';
import { Icon } from '../components/Icon';
import { Card, Kpi, PageHeader, Seg, StatusBadge } from '../components/ui';
import { ROLES, SALES12 } from '../data/seed';
import { fmt, r2 } from '../lib/format';
import { C, lowStock, useApp } from '../store';

const ORDERS12 = [96, 88, 104, 99, 110, 121, 82, 93, 106, 101, 112, 121];
const SPARK = {
  sales: SALES12.data.slice(-8), pending: [3, 2, 4, 3, 2, 3, 1, 1], back: [0, 1, 1, 3, 2, 2, 2, 2],
  due: [1, 2, 1, 2, 3, 2, 1, 1], quote: [2, 3, 2, 1, 2, 3, 2, 1], low: [5, 4, 3, 3, 2, 2, 2, 2],
};
const TOP5 = [
  { label: 'กระดาษ A4', value: 182, color: '#F97316' },
  { label: 'ดินสอ 2B', value: 140, color: '#FBBF24' },
  { label: 'ปากกาน้ำเงิน', value: 126, color: '#171717' },
  { label: 'สมุดปกอ่อน', value: 88, color: '#A3A3A3' },
  { label: 'แฟ้ม 3 นิ้ว', value: 41, color: '#D4D4D4' },
];

export default function Dashboard() {
  const s = useApp();
  const nav = useNavigate();
  const [series, setSeries] = useState<'sales' | 'orders'>('sales');
  const orders = (tab: string) => nav(`/orders?tab=${tab}`);
  const pend = s.db.orders.filter((o) => o.st === 'pending');
  const pendSum = pend.reduce((a, o) => a + o.total, 0);
  const recent = s.db.orders.filter((o) => o.st !== 'quote' && o.st !== 'expired').slice(0, 5);
  const head = <PageHeader code="A-05" title={`สวัสดี ${ROLES[s.role].name}`} sub="ติดตามยอดขาย เอกสาร และสต็อกของวันนี้ · วันอาทิตย์ที่ 22 พฤศจิกายน 2569" />;

  const low = (
    <Card title={<><Icon n="box" />สินค้าใกล้หมด</>} right={<a onClick={() => nav('/products?low=1')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>} body={false}>
      <table className="t"><thead><tr><th>สินค้า</th><th className="num">คงเหลือ</th><th className="num">จุดสั่งซื้อ</th></tr></thead>
        <tbody>{lowStock().map((p) => (
          <tr key={p.id} className="click" onClick={() => nav('/products?low=1')}>
            <td><div className="row"><span className="thumb"><Icon n="box" s={16} /></span><div><b>{p.name}</b><div className="hint">{p.id}{p.note ? ` · ${p.note}` : ''}</div></div></div></td>
            <td className="num red b">{p.onhand} แพ็ค</td><td className="num">{p.rop} แพ็ค</td>
          </tr>
        ))}</tbody></table>
    </Card>
  );
  const recentOrders = (
    <Card title={<><Icon n="doc" />ออเดอร์และเอกสารล่าสุด</>} right={<a onClick={() => nav('/orders')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>} body={false}>
      <table className="t"><thead><tr><th>เลขที่</th><th>ลูกค้า</th><th className="num">ยอดรวม</th><th>สถานะ</th></tr></thead>
        <tbody>{recent.map((o) => <tr key={o.id} className="click" onClick={() => nav(`/orders/${o.id}`)}><td className="b">{o.id}</td><td>{C(o.cust).name}</td><td className="num">{fmt(o.total)}</td><td><StatusBadge st={o.st} /></td></tr>)}</tbody></table>
    </Card>
  );

  if (s.role === 'owner') {
    const d = SALES12.data, pct = r2(((d[11] - d[10]) / d[10]) * 100);
    return (
      <>
        {head}
        <div className="grid g5 mb12">
          <Kpi dark spark={SPARK.sales} label="ยอดขายเดือนนี้" icon="chart" value={fmt(d[11])} sub={<><span className="up">↑ {pct}%</span> จาก ต.ค. 2569</>} onClick={() => orders('all')} />
          <Kpi spark={SPARK.pending} label="ออเดอร์รอชำระ" icon="doc" value={<>{pend.length} <small>รายการ</small></>} sub={`${fmt(pendSum)} บาท`} onClick={() => orders('pending')} />
          <Kpi spark={SPARK.back} label="ยอดค้างส่ง" icon="box" value={<>2 <small>แพ็ค</small></>} sub="1 ออเดอร์ · รอสินค้าเข้า" onClick={() => orders('partial')} />
          <Kpi spark={SPARK.low} label="สินค้าใกล้หมด" icon="alert" value={<>{lowStock().length} <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products?low=1')} />
          <Kpi spark={SPARK.due} label="ค้างเก็บงวดที่ 2" icon="cash" value="535.00" sub="1 ออเดอร์ (SO-256911-0001)" onClick={() => orders('partial')} />
        </div>
        <div className="grid g21 mb12">
          <Card title={<><Icon n="chart" />ยอดขาย 12 เดือน</>} right={<Seg value={series} onChange={setSeries} options={[['sales', 'ยอดขาย'], ['orders', 'ออเดอร์']]} />}>
            <div className="hint" style={{ marginTop: -6, marginBottom: 8 }}>ธ.ค. 2568 – พ.ย. 2569 · {series === 'sales' ? 'หน่วย: บาท (ไม่รวม VAT)' : 'หน่วย: ออเดอร์'} · ชี้เมาส์เพื่อดูแต่ละเดือน</div>
            {series === 'sales'
              ? <AreaChart key="s" labels={SALES12.labels} data={d} label="กราฟยอดขาย 12 เดือน" />
              : <AreaChart key="o" labels={SALES12.labels} data={ORDERS12} unit="ออเดอร์" money={false} label="กราฟจำนวนออเดอร์ 12 เดือน" />}
          </Card>
          <Card title={<><Icon n="check" />5 อันดับสินค้าขายดี</>} right={<span className="hint">พ.ย. 2569</span>}>
            <Donut slices={TOP5} center="577" sub="แพ็ครวม" unit="แพ็ค" />
          </Card>
        </div>
        <div className="grid g2">{recentOrders}{low}</div>
      </>
    );
  }

  if (s.role === 'sales')
    return (
      <>
        {head}
        <div className="grid g4 mb12">
          <Kpi dark spark={SPARK.pending} label="ออเดอร์รอชำระ" icon="doc" value={<>{pend.length} <small>รายการ</small></>} sub={`${fmt(pendSum)} บาท`} onClick={() => orders('pending')} />
          <Kpi spark={SPARK.quote} label="ใบเสนอราคาจะหมดอายุใน 7 วัน" icon="clock" value={<>1 <small>ใบ</small></>} sub="QT-256910-0015 · 25 พ.ย." onClick={() => orders('quote')} />
          <Kpi spark={SPARK.due} label="ยอดค้างเก็บงวดที่ 2" icon="cash" value="535.00" sub="1 ออเดอร์ (SO-256911-0001)" onClick={() => orders('partial')} />
          <Kpi spark={SPARK.low} label="สินค้าใกล้หมด" icon="box" value={<>{lowStock().length} <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products?low=1')} />
        </div>
        <div className="grid g2">{recentOrders}{low}</div>
        <p className="hint mt12">หน้าแรกของฝ่ายขายไม่แสดงต้นทุนและกำไร</p>
      </>
    );

  return (
    <>
      {head}
      <div className="grid g4 mb12">
        <Kpi dark spark={SPARK.low} label="สินค้าใกล้หมด" icon="alert" value={<>{lowStock().length} <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products?low=1')} />
        <Kpi spark={SPARK.back} label="สินค้าทั้งหมด" icon="box" value={<>{s.db.products.length} <small>รายการ</small></>} sub={`สถานะขาย ${s.db.products.filter((p) => p.status === 'ขาย').length}`} onClick={() => nav('/products')} />
        <Kpi spark={SPARK.pending} label="จองแล้วรวม" icon="clip" value={<>{s.db.products.reduce((a, p) => a + p.res, 0)} <small>แพ็ค</small></>} sub="รอส่งให้ลูกค้า" onClick={() => nav('/products')} />
        <Kpi spark={SPARK.due} label="คลังชำรุด" icon="trash" value={<>{s.db.products.reduce((a, p) => a + p.dmg, 0)} <small>แพ็ค</small></>} sub="รอส่งคืน/ตัดจำหน่าย" onClick={() => nav('/products')} />
      </div>
      {low}
    </>
  );
}
