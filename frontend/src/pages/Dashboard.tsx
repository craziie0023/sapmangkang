/** A-05 หน้าแรก (Dashboard) — ดึงข้อมูลจริงจาก GET /api/dashboard แยกตามตำแหน่ง */
import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, getDashboard, getSalesCompare, listDeals, userRoles, type AuthUser, type BizDeal, type Dashboard as DashData, type OrderStatus, type SalesCompare } from '../api';
import { AreaChart, BarsCompare, Donut, type Slice } from '../components/Charts';
import { Icon } from '../components/Icon';
import { fi, fmt } from '../lib/format';

const TH_MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

const STATUS: Record<OrderStatus, string> = {
  quote: 'ใบเสนอราคา', expired: 'หมดอายุ', pending: 'รอชำระเงิน', ready: 'พร้อมส่ง',
  partial: 'ส่งบางส่วน', comp: 'รอส่งชดเชย', closed: 'ปิดงาน', cancel: 'ยกเลิก',
};
const DONUT_COLORS = ['#F97316', '#FBBF24', '#171717', '#A3A3A3', '#D4D4D4'];

export default function Dashboard({ user }: { user: AuthUser }) {
  const nav = useNavigate();
  const primary = userRoles(user)[0];   // สิทธิ์หลัก (owner>sales>wh>driver) ใช้เลือกมุมมองแดชบอร์ด
  const [d, setD] = useState<DashData | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [compare, setCompare] = useState<SalesCompare | null>(null);
  const [deals, setDeals] = useState<BizDeal[]>([]);
  const [year, setYear] = useState<number | null>(null);          // ตัวกรองปียอดขายสะสม
  const [pendingMode, setPendingMode] = useState<'all' | 'month'>('all');  // ยอดรอรับชำระ: รวม/รายเดือน

  useEffect(() => {
    let alive = true;
    setLoading(true); setErr('');
    getDashboard()
      .then((x) => { if (alive) setD(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (primary !== 'owner') return;
    let alive = true;
    getSalesCompare(3).then((x) => {
      if (!alive) return;
      setCompare(x);
      if (x.years.length) setYear(x.years[x.years.length - 1].year);   // ปีล่าสุดเป็นค่าเริ่มต้น
    }).catch(() => { /* ไม่บล็อกหน้าแรก */ });
    listDeals().then((x) => { if (alive) setDeals(x); }).catch(() => { /* ไม่บล็อกหน้าแรก */ });
    return () => { alive = false; };
  }, [primary]);

  // ฝ่ายจัดส่ง: โหลดงานที่รอจัดส่ง (ออกใบส่งของแล้ว)
  useEffect(() => {
    if (primary !== 'driver') return;
    let alive = true;
    listDeals({ status: 'out_for_delivery' }).then((x) => { if (alive) setDeals(x); }).catch(() => { /* ไม่บล็อกหน้าแรก */ });
    return () => { alive = false; };
  }, [primary]);

  const head = (
    <div className="ph">
      <div>
        <h1><span className="code">A-05</span>สวัสดี {user.name}</h1>
        <div className="sub">ติดตามยอดขาย เอกสาร และสต็อกของวันนี้</div>
      </div>
    </div>
  );

  if (loading) return <>{head}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err || !d) return <>{head}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err || 'ไม่มีข้อมูล'}</div></div></>;

  const k = d.kpis;
  const lowTable = (
    <Card title={<><Icon n="box" />สินค้าใกล้หมด</>} right={<a onClick={() => nav('/products')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>}>
      <table className="t"><thead><tr><th>สินค้า</th><th className="num">คงเหลือ</th><th className="num">จุดสั่งซื้อ</th></tr></thead>
        <tbody>
          {d.low_stock.map((p) => (
            <tr key={p.id} className="click" onClick={() => nav('/products')}>
              <td><b>{p.name}</b><div className="hint">{p.id}{p.note ? ` · ${p.note}` : ''}</div></td>
              <td className="num red b">{p.onhand} แพ็ค</td><td className="num">{p.rop} แพ็ค</td>
            </tr>
          ))}
          {d.low_stock.length === 0 && <tr><td colSpan={3}><div className="empty">ไม่มีสินค้าต่ำกว่าจุดสั่งซื้อ</div></td></tr>}
        </tbody></table>
    </Card>
  );
  const recentTable = (
    <Card title={<><Icon n="doc" />ออเดอร์และเอกสารล่าสุด</>}>
      <table className="t"><thead><tr><th>เลขที่</th><th>ลูกค้า</th><th className="num">ยอดรวม</th><th>สถานะ</th></tr></thead>
        <tbody>
          {d.recent_orders.map((o) => (
            <tr key={o.id}><td className="b">{o.id}</td><td>{o.cust}</td><td className="num">{fmt(o.total)}</td>
              <td><span className={`badge s-${o.st}`}>{STATUS[o.st]}</span></td></tr>
          ))}
          {d.recent_orders.length === 0 && <tr><td colSpan={4}><div className="empty">ยังไม่มีออเดอร์</div></td></tr>}
        </tbody></table>
    </Card>
  );

  // ---------- เจ้าของกิจการ (ผู้บริหาร) ----------
  if (primary === 'owner') {
    const total5 = d.top5.reduce((a, s) => a + s.value, 0);
    const slices: Slice[] = d.top5.map((s, i) => ({ label: s.label, value: s.value, color: DONUT_COLORS[i % DONUT_COLORS.length] }));
    const years = compare?.years ?? [];
    const selYear = years.find((y) => y.year === year) ?? years[years.length - 1] ?? null;

    // ยอดรอรับชำระเงิน (จากเอกสารธุรกิจสถานะรอรับเงิน) + ตัวกรอง รวม/รายเดือน
    const now = new Date();
    const curMon = TH_MON[now.getMonth()], curBE = String(now.getFullYear() + 543);
    const pendingDeals = deals.filter((x) => x.status === 'inv_await_pay' || x.status === 'shipped_await_pay');
    const monthDeals = pendingDeals.filter((x) => x.date.includes(curMon) && x.date.includes(curBE));
    const shownPending = pendingMode === 'all' ? pendingDeals : monthDeals;
    const pendingAmt = shownPending.reduce((a, x) => a + x.grand_total, 0);

    return (
      <>{head}
        <div className="grid g4 mb12">
          <Kpi dark label={`ยอดขายสะสมปี ${selYear?.year ?? '–'}`} icon="chart" value={fmt(selYear?.total ?? 0)}
            sub={selYear?.yoy == null ? 'ปีฐาน (ไม่มีปีก่อนเทียบ)' : <><span className={selYear.yoy >= 0 ? 'up' : 'down'}>{selYear.yoy >= 0 ? '↑' : '↓'} {Math.abs(selYear.yoy)}%</span> เทียบปีก่อน</>} />

          <div className="kpi">
            <div className="k-ic"><Icon n="cash" s={20} /></div>
            <div className="row between" style={{ gap: 6, alignItems: 'center' }}>
              <div className="k-l">ยอดรอรับชำระเงิน</div>
              <div className="seg" role="radiogroup" style={{ transform: 'scale(.8)', transformOrigin: 'right center' }}>
                <button type="button" role="radio" aria-checked={pendingMode === 'all'} className={pendingMode === 'all' ? 'on' : ''} onClick={() => setPendingMode('all')}>รวม</button>
                <button type="button" role="radio" aria-checked={pendingMode === 'month'} className={pendingMode === 'month' ? 'on' : ''} onClick={() => setPendingMode('month')}>รายเดือน</button>
              </div>
            </div>
            <div className="k-v" onClick={() => nav('/biz?status=inv_await_pay')} style={{ cursor: 'pointer' }}>{fmt(pendingAmt)} <small>บาท</small></div>
            <div className="k-s">{shownPending.length} ใบ · {pendingMode === 'all' ? 'ทุกช่วงเวลา' : `${curMon} ${curBE}`}</div>
          </div>

          <Kpi label="สินค้าใกล้หมด" icon="alert" value={`${k.low_stock}`} unit="รายการ" sub="ต่ำกว่าจุดสั่งซื้อ" red onClick={() => nav('/products')} />
          <Kpi label={`จำนวนออเดอร์ปี ${selYear?.year ?? '–'}`} icon="doc" value={fi(selYear?.orders ?? 0)} unit="ออเดอร์" sub="ยอดสะสมทั้งปี" />
        </div>

        <div className="grid g21 mb12">
          <Card title={<><Icon n="chart" />กราฟเปรียบเทียบยอดขายย้อนหลัง {years.length || 3} ปี</>}
            right={years.length > 0 ? (
              <select className="in" style={{ width: 'auto' }} value={year ?? ''} onChange={(e) => setYear(Number(e.target.value))} aria-label="เลือกปียอดขายสะสม">
                {years.map((y) => <option key={y.year} value={y.year}>ปี {y.year} (ค.ศ. {y.year - 543})</option>)}
              </select>
            ) : undefined}>
            {years.length ? (
              <>
                <div className="hint" style={{ marginTop: -6, marginBottom: 8 }}>หน่วย: บาท (ไม่รวม VAT) · แท่งสีเข้ม = ปีที่เลือก ({selYear?.year})</div>
                <BarsCompare items={years.map((y) => ({ label: String(y.year), value: y.total }))} highlight={String(selYear?.year ?? '')} />
              </>
            ) : <div className="empty">กำลังโหลดข้อมูลเปรียบเทียบ…</div>}
          </Card>
          <Card title={<><Icon n="check" />5 อันดับสินค้าขายดี</>}>
            {slices.length ? <Donut slices={slices} center={fi(total5)} sub="แพ็ครวม" unit="แพ็ค" />
              : <div className="empty">ยังไม่มีข้อมูลการขาย</div>}
          </Card>
        </div>

        <div className="card mb12">
          <div className="card-h"><h3><Icon n="chart" />ยอดขายรายเดือน · ปี {selYear?.year ?? ''}</h3>
            <div className="r"><a onClick={() => nav('/reports/compare')}>ดูรายงานเต็ม <Icon n="chevR" s={14} /></a></div></div>
          <div className="card-b">
            {selYear ? <AreaChart key={selYear.year} labels={TH_MON} data={selYear.months} label={`กราฟยอดขายรายเดือน ปี ${selYear.year}`} />
              : <div className="empty">ไม่มีข้อมูล</div>}
          </div>
        </div>

        <div className="grid g2">{recentTable}{lowTable}</div>
      </>
    );
  }

  // ---------- ฝ่ายคลังสินค้า ----------
  if (primary === 'wh') {
    return (
      <>{head}
        <div className="grid g4 mb12">
          <Kpi dark label="สินค้าใกล้หมด" icon="alert" value={`${k.low_stock}`} unit="รายการ" sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products')} />
          <Kpi label="สินค้าทั้งหมด" icon="box" value={`${k.products_total}`} unit="รายการ" sub={`สถานะขาย ${k.products_selling}`} onClick={() => nav('/products')} />
          <Kpi label="จองแล้วรวม" icon="clip" value={fi(k.reserved_total)} unit="แพ็ค" sub="รอส่งให้ลูกค้า" />
          <Kpi label="คลังชำรุด" icon="trash" value={fi(k.damaged_total)} unit="แพ็ค" sub="รอส่งคืน/ตัดจำหน่าย" />
        </div>
        {lowTable}
      </>
    );
  }

  // ---------- ฝ่ายจัดส่ง ----------
  if (primary === 'driver') {
    return (
      <>{head}
        <div className="grid g4 mb12">
          <Kpi dark label="งานรอจัดส่ง" icon="truck" value={`${deals.length}`} unit="รายการ" sub="ออกใบส่งของแล้ว · รอยืนยัน" onClick={() => nav('/delivery')} />
          <Kpi label="สินค้าใกล้หมด" icon="alert" value={`${k.low_stock}`} unit="รายการ" sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products')} />
        </div>
        <Card title={<><Icon n="truck" />งานที่ต้องจัดส่ง</>} right={<a onClick={() => nav('/delivery')}>ไปหน้างานจัดส่ง <Icon n="chevR" s={14} /></a>}>
          <table className="t"><thead><tr><th>เลขที่</th><th>ลูกค้า</th><th className="num">ยอดรวม</th><th>สถานะ</th></tr></thead>
            <tbody>
              {deals.map((d2) => (
                <tr key={d2.no} className="click" onClick={() => nav('/delivery')}>
                  <td className="b">{d2.no}</td><td>{d2.custName}</td><td className="num">{fmt(d2.grand_total)}</td>
                  <td><span className="badge s-partial">{d2.statusLabel}</span></td></tr>
              ))}
              {deals.length === 0 && <tr><td colSpan={4}><div className="empty">ไม่มีงานรอจัดส่ง</div></td></tr>}
            </tbody></table>
        </Card>
      </>
    );
  }

  // ---------- ฝ่ายขาย ----------
  return (
    <>{head}
      <div className="grid g4 mb12">
        <Kpi dark label="ออเดอร์รอชำระ" icon="doc" value={`${k.pending_orders}`} unit="รายการ" sub={`${fmt(k.pending_amount)} บาท`} />
        <Kpi label="ยอดค้างเก็บงวดที่ 2" icon="cash" value={fmt(k.due_installment2)} sub="รอเรียกเก็บ" />
        <Kpi label="จองแล้วรวม" icon="clip" value={fi(k.reserved_total)} unit="แพ็ค" sub="รอส่งให้ลูกค้า" />
        <Kpi label="สินค้าใกล้หมด" icon="alert" value={`${k.low_stock}`} unit="รายการ" sub="ต่ำกว่าจุดสั่งซื้อ" red onClick={() => nav('/products')} />
      </div>
      <div className="grid g2">{recentTable}{lowTable}</div>
      <p className="hint mt12">หน้าแรกของฝ่ายขายไม่แสดงต้นทุนและกำไร</p>
    </>
  );
}

function Kpi({ label, value, unit, sub, icon, dark, red, onClick }: {
  label: string; value: string; unit?: string; sub: ReactNode; icon: string; dark?: boolean; red?: boolean; onClick?: () => void;
}) {
  return (
    <button className={`kpi ${dark ? 'dark' : ''}`} onClick={onClick} type="button">
      <div className="k-ic"><Icon n={icon} s={20} /></div>
      <div className="k-l">{label}</div>
      <div className="k-v"><span className={red ? 'red' : ''}>{value}</span> {unit && <small>{unit}</small>}</div>
      <div className="k-s">{sub}</div>
    </button>
  );
}

function Card({ title, right, children }: { title: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <div className="card">
      <div className="card-h"><h3>{title}</h3>{right && <div className="r">{right}</div>}</div>
      <div className="card-b">{children}</div>
    </div>
  );
}

